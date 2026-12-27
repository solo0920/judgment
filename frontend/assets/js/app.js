(()=>{var Au=Object.defineProperty;var ys=(e,t)=>{for(var s in t)Au(e,s,{get:t[s],enumerable:!0})};var si="judgment.api_base",pa="judgment.admin_token",ai="http://127.0.0.1:9200",Dt=class extends Error{constructor(t,s=0,a=null){super(t),this.name="ApiError",this.status=s,this.detail=a}};function ac(e){return["localhost","127.0.0.1","::1","[::1]"].includes(e)}function Ps(e){let t=String(e??"").trim();if(!t||t==="/")return"";t=t.replace(/\/+$/,""),!/^https?:\/\//i.test(t)&&!t.startsWith("/")&&(t=`${ac(t.split(":")[0])?"http":"https"}://${t}`);try{let s=new URL(t,window.location.href);return s.protocol!=="http:"&&s.protocol!=="https:"?"":`${s.origin}${s.pathname==="/"?"":s.pathname.replace(/\/+$/,"")}`}catch{return t}}function ni(e){let t=Ps(e);if(!t)return!0;try{let s=new URL(t);return s.protocol==="http:"||s.protocol==="https:"}catch{return!1}}function ri(){try{let e=new URLSearchParams(window.location.search);return e.has("api")?Ps(e.get("api")):null}catch{return null}}function ii(){try{let e=window.localStorage.getItem(si);return e===null?null:Ps(e)}catch{return null}}function oi(){let e=window.JUDGMENT_CONFIG&&window.JUDGMENT_CONFIG.apiBase;return Ps(e||"")}function ws(){let e=ri();if(e!==null)return e;let t=ii();if(t!==null)return t;let s=oi();return s||(window.location.protocol==="file:"?ai:"")}function qu(){if(ri()!==null)return!0;let e=ii();return e!==null?!!e:!!oi()}function us(){return ri()!==null?"query":ii()!==null?"storage":oi()?"config":window.location.protocol==="file:"?"file-default":"same-origin"}function Pn(){return qu()||window.location.protocol==="file:"||!window.JUDGMENT_CONFIG?!1:!ac(window.location.hostname)}function ci(e){let t=Ps(e);try{t?window.localStorage.setItem(si,t):window.localStorage.removeItem(si)}catch{}return t}function On(){try{let e=String(window.sessionStorage.getItem(pa)||"").trim();if(e)return e;let t=String(window.localStorage.getItem(pa)||"").trim();return t?(window.sessionStorage.setItem(pa,t),window.localStorage.removeItem(pa),t):""}catch{return""}}function Dn(e){let t=String(e||"").trim();try{t?window.sessionStorage.setItem(pa,t):window.sessionStorage.removeItem(pa),window.localStorage.removeItem(pa)}catch{}return t}function In(){return us()==="query"?"":On()}function Vs(e=ws()){return e||"\u540C\u6E90\uFF08\u76EE\u524D\u7DB2\u57DF\uFF09"}function qt(e,t=ws()){return t?`${t}${e.startsWith("/")?e:`/${e}`}`:e}function ti(){return us()==="query"?"":ws()}async function Lu(){let e=In(),t={Accept:"application/json"};e&&(t["X-Judgment-Admin-Token"]=e);try{let s=await fetch(qt("/api/auth/sse-ticket"),{method:"POST",headers:t,credentials:"include"});if(!s.ok)return"";let a=await s.json();return String(a.ticket||"")}catch{return""}}function Bt(e,t,{onError:s=null,onProgress:a=null}={}){if(document.body.classList.contains("is-demo-visitor"))return()=>{};let n=(Array.isArray(e)?e:[e]).map(b=>String(b||"").trim()).filter(Boolean);if(!n.length||typeof EventSource>"u")return()=>{};let i=null,o=0,c=!1,l=null,u=b=>{let p={};try{p=JSON.parse(b.data||"{}")}catch{p={}}p.initial&&o<=1&&!p.snapshot||t?.(p.topic||n[0],p)},v=b=>{let p={};try{p=JSON.parse(b.data||"{}")}catch{p={}}a?.(p.topic||n[0],p)},h=async()=>{if(c)return;let b=await Lu();if(c)return;let p=new URLSearchParams({topic:n.join(",")});b&&p.set("ticket",b),i=new EventSource(qt(`/api/events/stream?${p.toString()}`),{withCredentials:!0}),i.onopen=()=>{o+=1,l&&(window.clearTimeout(l),l=null)},i.addEventListener("refresh",u),i.addEventListener("progress",v),i.onerror=()=>{s?.(),!(c||!i)&&(i.close(),i=null,!l&&(l=window.setTimeout(()=>{l=null,h()},3e3)))}};return h(),()=>{c=!0,l&&(window.clearTimeout(l),l=null),i&&(i.removeEventListener("refresh",u),i.removeEventListener("progress",v),i.close(),i=null)}}var Cn=new Map,Rn=new Map;function Mu({cached:e=!1}={}){let t=e?"/api/quality?cached=1":"/api/quality",s=Rn.get(t);if(s)return s;let a=te(t,{timeout:18e4,trackClient:!1});Rn.set(t,a);let n=()=>window.setTimeout(()=>{Rn.get(t)===a&&Rn.delete(t)},1500);return a.then(n,n),a}function Tu({cached:e=!1,slim:t=!1}={}){let s=new URLSearchParams;e&&s.set("cached","1"),t&&s.set("slim","1");let a=s.toString(),n=`/api/processing${a?`?${a}`:""}`,i=Cn.get(n);if(i)return i;let o=te(n,{timeout:45e3,trackClient:!1});Cn.set(n,o);let c=()=>window.setTimeout(()=>{Cn.get(n)===o&&Cn.delete(n)},1500);return o.then(c,c),o}function li(e){return`\u7121\u6CD5\u9023\u7DDA\u5230\u4F3A\u670D\u5668${e?`\uFF08${e}\uFF09`:""}\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u662F\u5426\u555F\u52D5\uFF0C\u6216\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u8A2D\u5B9A\u5F8C\u7AEF\u4F4D\u5740\u3002`}async function te(e,t={}){let{base:s,...a}=t,n=s!==void 0?Ps(s):ws(),i=new AbortController,o=t.timeout===void 0?3e4:t.timeout,c=o>0?window.setTimeout(()=>i.abort(),o):null,l=Date.now(),u=performance.now(),v=t.requestId||nc(),h={Accept:"application/json",...t.body?{"Content-Type":"application/json"}:{},"X-Judgment-Request-Id":v,"X-Judgment-Client-Started-At":String(l),...In()?{"X-Judgment-Admin-Token":In()}:{},...t.headers||{}},b;try{b=await fetch(qt(e,n),{...a,headers:h,credentials:"include",signal:i.signal})}catch(L){throw L.name==="AbortError"?new Dt("\u8ACB\u6C42\u903E\u6642\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",0,null):new Dt(li(n),0,L)}finally{c&&window.clearTimeout(c)}let p=null;if((b.headers.get("content-type")||"").includes("application/json"))try{p=await b.json()}catch{p=null}else try{p=await b.text()}catch{p=null}let y=performance.now(),_=b.headers.get("X-Judgment-Request-Id")||v;if(t.trackClient!==!1&&_){let L=Math.round(performance.now()-u);window.requestAnimationFrame(()=>{window.requestAnimationFrame(()=>{rc({request_id:_,route:`${window.location.pathname}${window.location.hash||""}`,total_ms:L,render_ms:Math.max(0,Math.round(performance.now()-y)),status:b.ok?"success":"failed"})})})}if(!b.ok){b.status===403&&p&&typeof p=="object"&&["demo_closed","demo_hard_disabled"].includes(p.code)&&window.dispatchEvent(new CustomEvent("judgment:demo-denied",{detail:p}));let L=p&&typeof p=="object"?p.detail||p.message:p,M=typeof L=="string"&&L?L:`\u4F3A\u670D\u5668\u56DE\u61C9 ${b.status}\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002`;throw new Dt(M,b.status,L)}return p}function nc(){try{if(window.crypto&&typeof window.crypto.randomUUID=="function")return window.crypto.randomUUID().replace(/-/g,"").slice(0,32)}catch{}return`req${Date.now().toString(36)}${Math.random().toString(36).slice(2,10)}`}function rc(e){if(!document.body.classList.contains("is-demo-visitor"))try{fetch(qt("/api/performance/client",ws()),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(e),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}async function ic(e){let t=Ps(e);if(!ni(t))throw new Dt("API \u4F4D\u5740\u683C\u5F0F\u4E0D\u6B63\u78BA\uFF0C\u8ACB\u8F38\u5165 http:// \u6216 https:// \u958B\u982D\u7684\u7DB2\u5740\u3002");let s=performance.now(),a=new AbortController,n=window.setTimeout(()=>a.abort(),1e4);try{let i=await fetch(qt("/api/health",t),{headers:{Accept:"application/json"},signal:a.signal});if(!i.ok)throw new Dt(`API \u56DE\u61C9 ${i.status}\u3002`,i.status);let o=await i.json();return{base:t,version:o.version||"\u2014",duration_ms:Math.round(performance.now()-s)}}catch(i){throw i instanceof Dt?i:i.name==="AbortError"?new Dt("\u9023\u7DDA\u6E2C\u8A66\u903E\u6642\uFF0C\u8ACB\u78BA\u8A8D API \u4F4D\u5740\u8207\u7DB2\u8DEF\u3002",0,i):new Dt(li(t),0,i)}finally{window.clearTimeout(n)}}var H={health(){return te("/api/health")},authMe(){return te("/api/auth/me",{base:ti(),trackClient:!1})},authLogout(){return te("/api/auth/logout",{method:"POST",base:ti(),trackClient:!1})},authLogoutAll(){return te("/api/auth/logout-all",{method:"POST",base:ti(),trackClient:!1})},demoStatus(){return te("/api/demo/status",{timeout:15e3,trackClient:!1})},adminDemo(){return te("/api/admin/demo",{timeout:15e3,trackClient:!1})},updateDemo(e){return te("/api/admin/demo",{method:"PUT",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},adminSecurityAudit(e=20){return te(`/api/admin/security-audit?limit=${encodeURIComponent(e)}`,{timeout:15e3,trackClient:!1})},closeDemo(){return te("/api/admin/demo/close",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},adminSiteVersion(){return te("/api/admin/site",{timeout:15e3,trackClient:!1})},checkSiteVersion(){return te("/api/admin/site/check",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},deploySiteVersion(){return te("/api/admin/site/deploy",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},demoAudit(e=20){let t=new URLSearchParams({limit:String(e)});return te(`/api/admin/demo/audit?${t.toString()}`,{timeout:15e3,trackClient:!1})},status(){return te("/api/status",{trackClient:!1})},ollamaHosts(){return te("/api/llama-server/hosts",{timeout:3e4,trackClient:!1})},addOllamaHost(e){return te("/api/llama-server/hosts",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},updateOllamaHost(e,t){return te(`/api/llama-server/hosts/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},deleteOllamaHost(e){return te(`/api/llama-server/hosts/${encodeURIComponent(e)}`,{method:"DELETE",timeout:3e4,trackClient:!1})},activateOllamaHost(e){return te(`/api/llama-server/hosts/${encodeURIComponent(e)}/activate`,{method:"POST",timeout:3e4,trackClient:!1})},deactivateOllamaHosts(){return te("/api/llama-server/hosts/deactivate",{method:"POST",timeout:3e4,trackClient:!1})},reorderOllamaHosts(e){return te("/api/llama-server/hosts/reorder",{method:"POST",body:JSON.stringify({host_ids:e}),timeout:3e4,trackClient:!1})},checkOllamaCapabilities(){return te("/api/llama-server/hosts/capabilities/test",{method:"POST",timeout:18e4,trackClient:!1})},selectOllamaModel(e,t){return te(`/api/llama-server/hosts/${encodeURIComponent(e)}/models/select`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},clearOllamaModel(e,t){return te(`/api/llama-server/hosts/${encodeURIComponent(e)}/models/clear`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},systemUsage(){return te("/api/system-usage",{trackClient:!1})},indexVersions(){return te("/api/index-versions",{trackClient:!1})},indexVersion(e){return te(`/api/index-versions/${encodeURIComponent(e)}`,{trackClient:!1})},validateIndexVersion(e){return te(`/api/index-versions/${encodeURIComponent(e)}/validate`,{method:"POST",trackClient:!1})},activateIndexVersion(e){return te(`/api/index-versions/${encodeURIComponent(e)}/activate`,{method:"POST",trackClient:!1})},rollbackIndexVersion(){return te("/api/index-versions/rollback",{method:"POST",trackClient:!1})},reconcileIndexAlias(e=!1){return te("/api/index-alias/reconcile",{method:"POST",body:JSON.stringify({repair:!!e}),trackClient:!1})},catalog(){return te("/api/catalog")},homeSummary(){return te("/api/home")},judgmentStats(){return te("/api/judgment-stats")},query({database:e,filters:t,page:s=1,pageSize:a=25}){return te("/api/query",{method:"POST",body:JSON.stringify({database:e,filters:t,page:s,page_size:a})})},dataSuggest({kind:e,query:t="",limit:s=12}){let a=new URLSearchParams({kind:e,query:t,limit:String(s)});return te(`/api/data/suggest?${a.toString()}`,{timeout:45e3,trackClient:!1})},schemaSuggest({database:e,table:t,column:s,query:a,limit:n=1e3}){let i=new URLSearchParams({database:e,table:t,column:s,q:a||"",limit:String(n)});return te(`/api/schema/suggest?${i.toString()}`,{timeout:3e4})},lawDetail(e,t="",s="",a=""){let n=new URLSearchParams({law_key:e});return t&&n.set("source_type",t),s&&n.set("version_id",String(s)),a&&n.set("article_no",String(a)),te(`/api/law?${n.toString()}`,{timeout:45e3})},judgmentDetail(e,t=""){let s=new URLSearchParams({jid:e});return t&&s.set("source",t),te(`/api/judgment?${s.toString()}`,{timeout:45e3})},testMode(){return te("/api/test-mode",{trackClient:!1})},llmModels(){return te("/api/llm/models",{timeout:6e4,trackClient:!1})},testLlmModels(){return te("/api/llm/models/test",{method:"POST",timeout:12e4,trackClient:!1})},rerankStatus(){return te("/api/rerank/status",{timeout:6e4,trackClient:!1})},testReranker(){return te("/api/rerank/test",{method:"POST",timeout:12e4,trackClient:!1})},selectLlmModel(e,t=null){return te("/api/llm/model",{method:"POST",body:JSON.stringify({model:e,host_id:t}),timeout:3e4,trackClient:!1})},setTestMode(e){return te("/api/test-mode",{method:"POST",body:JSON.stringify({enabled:!!e}),trackClient:!1})},testRuns(e=20){let t=new URLSearchParams({limit:String(e)});return te(`/api/test-runs?${t.toString()}`,{trackClient:!1})},testRunCurrent(){return te("/api/test-runs/current",{trackClient:!1})},testRun(e){return te(`/api/test-runs/${encodeURIComponent(e)}`,{trackClient:!1})},performanceOptions(){return te("/api/performance/options",{trackClient:!1})},performance(e={},t=1,s=25){let a=new URLSearchParams;for(let[n,i]of Object.entries(e))i==null||i===""||a.set(n,String(i));return a.set("page",String(t)),a.set("page_size",String(s)),te(`/api/performance?${a.toString()}`,{timeout:45e3,trackClient:!1})},quality({cached:e=!1}={}){return Mu({cached:e})},demoQuality(){return te("/api/demo/quality",{timeout:2e4,trackClient:!1})},processing({cached:e=!1,slim:t=!1}={}){return Tu({cached:e,slim:t})},demoProcessing(){return te("/api/demo/processing",{timeout:2e4,trackClient:!1})},processingActive(){return te("/api/processing/active",{timeout:3e3,trackClient:!1})},judgmentDownloadStatus(){return te("/api/judgment-download/status",{timeout:3e4,trackClient:!1})},versioningSummary(){return te("/api/versioning/summary",{trackClient:!1})},updatesStatus(){return te("/api/updates/status",{trackClient:!1})},checkCourts(){return te("/api/courts/check",{timeout:6e4,trackClient:!1})},checkLawVersions(){return te("/api/law-versions/check",{timeout:6e4,trackClient:!1})},checkUpdates(e=[]){let t=Array.isArray(e)&&e.length?{source_types:e}:{};return te("/api/updates/check",{method:"POST",body:JSON.stringify(t),timeout:12e4,trackClient:!1})},versioningSnapshots(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.limit&&t.set("limit",String(e.limit)),te(`/api/versioning/judgments/snapshots?${t.toString()}`,{trackClient:!1})},versioningChanges(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.since_id&&t.set("since_id",String(e.since_id)),e.limit&&t.set("limit",String(e.limit)),te(`/api/versioning/judgments/changes?${t.toString()}`,{trackClient:!1})},versioningJudgment(e){return te(`/api/versioning/judgments/${encodeURIComponent(e)}`,{trackClient:!1})},versioningVersion(e){return te(`/api/versioning/judgments/versions/${encodeURIComponent(e)}`,{trackClient:!1})},versioningVector(e,t){return te(`/api/versioning/judgments/${encodeURIComponent(e)}/vectors/${encodeURIComponent(t)}`,{trackClient:!1})},versioningAudit(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.since_id&&t.set("since_id",String(e.since_id)),e.limit&&t.set("limit",String(e.limit||500)),te(`/api/versioning/audit?${t.toString()}`,{trackClient:!1})},questionBankStats(){return te("/api/question-bank/stats",{trackClient:!1})},questionBankItems(e={},t=50,s=0){let a=new URLSearchParams;for(let[n,i]of Object.entries(e))if(!(i==null||i==="")){if(Array.isArray(i)){for(let o of i)o==null||o===""||a.append(n,String(o));continue}a.set(n,String(i))}return a.set("limit",String(t)),a.set("offset",String(s)),te(`/api/question-bank/items?${a.toString()}`,{timeout:45e3,trackClient:!1})},questionBankTags(e="",t=12){let s=new URLSearchParams({query:e,limit:String(t)});return te(`/api/question-bank/tags?${s.toString()}`,{timeout:45e3,trackClient:!1})},questionBankItem(e){return te(`/api/question-bank/items/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},createQuestionBankItem(e){return te("/api/question-bank/items",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},createQuestionBankItemWithAI(e){return te("/api/question-bank/ai-items",{method:"POST",body:JSON.stringify(e),timeout:42e4,trackClient:!1})},updateQuestionBankItem(e,t){return te(`/api/question-bank/items/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},deleteQuestionBankItem(e){return te(`/api/question-bank/items/${encodeURIComponent(e)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},restoreQuestionBankItem(e){return te(`/api/question-bank/items/${encodeURIComponent(e)}/restore`,{method:"POST",timeout:45e3,trackClient:!1})},submitQuestionBankItemForReview(e){return te(`/api/question-bank/items/${encodeURIComponent(e)}/submit`,{method:"POST",timeout:45e3,trackClient:!1})},reviewQuestionBankItem(e,t){return te(`/api/question-bank/items/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},importQuestionBank(e){return te("/api/question-bank/import",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},exportQuestionBank({status:e="accepted"}={}){let t=new URLSearchParams({status:e});return te(`/api/question-bank/export?${t.toString()}`,{timeout:45e3,trackClient:!1})},revalidateQuestionBank(){return te("/api/question-bank/revalidate",{method:"POST",body:JSON.stringify({}),timeout:12e4,trackClient:!1})},benchmarkReadyQuestions(e=200){return te(`/api/question-bank/benchmark-ready?limit=${e}`,{timeout:45e3,trackClient:!1})},benchmarkSuites(){return te("/api/benchmark/suites",{timeout:45e3,trackClient:!1})},benchmarkSuiteLatestAnswers(e){return te(`/api/benchmark/suites/${encodeURIComponent(e)}/latest-answers`,{timeout:45e3,trackClient:!1})},removeBenchmarkSuiteItem(e,t){return te(`/api/benchmark/suites/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},createBenchmarkSuite(e){return te("/api/benchmark/suites",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},updateBenchmarkSuite(e,t){return te(`/api/benchmark/suites/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},deleteBenchmarkSuite(e){return te(`/api/benchmark/suites/${encodeURIComponent(e)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},benchmarkRuns(e=20){return te(`/api/benchmark/runs?limit=${e}`,{timeout:45e3,trackClient:!1})},startBenchmarkRun(e){return te("/api/benchmark/runs",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},benchmarkRun(e,t=!0){return te(`/api/benchmark/runs/${encodeURIComponent(e)}?include_cases=${t}`,{timeout:45e3,trackClient:!1})},stopBenchmarkRun(e){return te(`/api/benchmark/runs/${encodeURIComponent(e)}/stop`,{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},reviewBenchmarkResult(e,t){return te(`/api/benchmark/results/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},benchmarkModels(){return te("/api/benchmark/models",{timeout:45e3,trackClient:!1})},benchmarkFingerprintHistory(e,t=50){return te(`/api/benchmark/fingerprints/${encodeURIComponent(e)}?limit=${t}`,{timeout:45e3,trackClient:!1})},processingPlan(){return te("/api/processing/plan",{timeout:45e3,trackClient:!1})},startProcessingWorkflow(e){return te(`/api/processing/workflows/${encodeURIComponent(e)}/run`,{method:"POST",body:JSON.stringify({})})},startProcessingUpdate(e=!1){return te("/api/processing/update",{method:"POST",body:JSON.stringify({index:!!e}),timeout:45e3,trackClient:!1})},stopProcessingUpdate(){return te("/api/processing/stop",{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},rag(e,t={}){return te("/api/rag/query",{method:"POST",body:JSON.stringify({question:e,conversation_id:t.conversationId||""}),timeout:t.testMode?0:3e5})},ragShareCreate(e){return te("/api/rag/share",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragShareGet(e){return te(`/api/rag/share/${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},ragFeedbackCreate(e){return te("/api/rag/feedback",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragQuestionCandidateCreate(e){return te("/api/rag/question-bank-candidate",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragFeedbackStats(){return te("/api/rag/feedback/stats",{timeout:3e4,trackClient:!1})},ragOpencodeSummary(){return te("/api/rag/opencode/summary",{timeout:3e4,trackClient:!1})},ragOpencodeQueue(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/opencode/queue${s}`,{timeout:45e3,trackClient:!1})},ragOpencodeBatches(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/opencode/batches${s}`,{timeout:45e3,trackClient:!1})},ragOpencodeBatchCreate(e){return te("/api/rag/opencode/batches",{method:"POST",body:JSON.stringify(e),timeout:6e4,trackClient:!1})},ragOpencodeBatchDetail(e){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}`,{timeout:6e4,trackClient:!1})},ragOpencodeBatchUpdate(e,t){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragOpencodeBatchDeliver(e){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/deliver`,{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},ragOpencodeBatchRerun(e,t=5){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/rerun`,{method:"POST",body:JSON.stringify({limit:t}),timeout:0,trackClient:!1})},ragOpencodeItemUpdate(e,t,s){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`,{method:"PATCH",body:JSON.stringify(s),timeout:3e4,trackClient:!1})},ragOpencodeItemAccept(e,t,s={}){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}/accept`,{method:"POST",body:JSON.stringify(s),timeout:3e4,trackClient:!1})},ragOpencodeItemReject(e,t,s={}){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}/reject`,{method:"POST",body:JSON.stringify(s),timeout:3e4,trackClient:!1})},ragOpencodeBatchAccept(e,t={}){return te(`/api/rag/opencode/batches/${encodeURIComponent(e)}/accept`,{method:"POST",body:JSON.stringify(t),timeout:6e4,trackClient:!1})},async ragOpencodeHandoffDownload(e){let t=In(),s=await fetch(qt(`/api/rag/opencode/batches/${encodeURIComponent(e)}/handoff`),{credentials:"include",cache:"no-store",headers:t?{"X-Judgment-Admin-Token":t}:{}});if(!s.ok)throw new Error(`\u4E0B\u8F09 handoff \u5931\u6557\uFF08HTTP ${s.status}\uFF09`);return s.blob()},speckitDocuments(){return te("/api/speckit/documents",{timeout:45e3,trackClient:!1})},speckitDocument(e){return te(`/api/speckit/document?path=${encodeURIComponent(String(e||""))}`,{timeout:45e3,trackClient:!1})},speckitAcceptance(){return te("/api/speckit/acceptance",{timeout:45e3,trackClient:!1})},speckitUpdateAcceptance(e,t={}){return te(`/api/speckit/acceptance/items/${encodeURIComponent(String(e||""))}`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},speckitBulkAcceptance(e,t="pass"){return te("/api/speckit/acceptance/bulk",{method:"POST",body:JSON.stringify({document:String(e||""),status:String(t||"pass")}),timeout:45e3,trackClient:!1})},speckitRecords(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/speckit/records${s}`,{timeout:45e3,trackClient:!1})},ragFeedbackList(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/feedback${s}`,{timeout:45e3,trackClient:!1})},ragFeedbackIssues(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/feedback-issues${s}`,{timeout:3e4,trackClient:!1})},ragFeedbackIssueDetail(e,t=30){return te(`/api/rag/feedback-issues/${encodeURIComponent(e)}?days=${encodeURIComponent(t)}`,{timeout:45e3,trackClient:!1})},holdoutRotations(e="pending",t=50){return te(`/api/rag/holdout-rotations?status=${encodeURIComponent(e)}&limit=${encodeURIComponent(t)}`,{timeout:45e3,trackClient:!1})},planHoldoutRotations(e={}){return te("/api/rag/holdout-rotations/plan",{method:"POST",body:JSON.stringify(e),timeout:6e4,trackClient:!1})},applyHoldoutRotation(e,t={}){return te(`/api/rag/holdout-rotations/${encodeURIComponent(e)}/apply`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},rejectHoldoutRotation(e,t={}){return te(`/api/rag/holdout-rotations/${encodeURIComponent(e)}/reject`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackIssueBatch(e,t){return te(`/api/rag/feedback-issues/${encodeURIComponent(e)}/batch`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackIssueCreate(e){return te("/api/rag/feedback-issues",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragFeedbackIssueUpdate(e,t){return te(`/api/rag/feedback-issues/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragFeedbackDetail(e){return te(`/api/rag/feedback/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},ragFeedbackUpdate(e,t){return te(`/api/rag/feedback/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackPromote(e){return te(`/api/rag/feedback/${encodeURIComponent(e)}/promote`,{method:"POST",body:JSON.stringify({}),timeout:6e4,trackClient:!1})},ragFeedbackRerun(e){return te(`/api/rag/feedback/${encodeURIComponent(e)}/rerun`,{method:"POST",body:JSON.stringify({}),timeout:3e5,trackClient:!1})},ragReviewQueue(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/feedback/review-queue${s}`,{timeout:45e3,trackClient:!1})},ragReviewCandidate(e){return te(`/api/rag/feedback/review-queue/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},ragReviewMark(e,t){return te(`/api/rag/feedback/review-queue/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragQualityReport(e=7){return te(`/api/rag/feedback/report?days=${encodeURIComponent(e)}`,{timeout:6e4,trackClient:!1})},ragFeedbackExperiment(e){return te("/api/rag/feedback/experiments",{method:"POST",body:JSON.stringify(e),timeout:9e5,trackClient:!1})},ragFeedbackExperiments(e=20){return te(`/api/rag/feedback/experiments?limit=${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},ragFeedbackEvaluate(e){return te("/api/rag/feedback/evaluate",{method:"POST",body:JSON.stringify(e),timeout:6e5,trackClient:!1})},ragFeedbackEvaluations(e=20){return te(`/api/rag/feedback/evaluations?limit=${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},async ragFeedbackExport(e={}){let t=new URLSearchParams;for(let[a,n]of Object.entries(e))n==null||n===""||t.set(a,String(n));let s=t.toString()?`?${t.toString()}`:"";return te(`/api/rag/feedback/export${s}`,{timeout:6e4,trackClient:!1})},async ragStream(e,{testMode:t=!1,conversationId:s="",onStep:a=null,onPartial:n=null,onQueued:i=null,onToken:o=null,onTokenReset:c=null}={}){let l=ws(),u=new AbortController,v=t?0:3e5,h=v>0?window.setTimeout(()=>u.abort(),v):null,b=Date.now(),p=performance.now(),m=nc(),y={Accept:"text/event-stream","Content-Type":"application/json","X-Judgment-Request-Id":m,"X-Judgment-Client-Started-At":String(b)},_;try{_=await fetch(qt("/api/rag/query/stream",l),{method:"POST",headers:y,body:JSON.stringify({question:e,conversation_id:s}),credentials:"include",signal:u.signal})}catch(ne){throw ne.name==="AbortError"?new Dt("\u8ACB\u6C42\u903E\u6642\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",0,null):new Dt(li(l),0,ne)}finally{h&&window.clearTimeout(h)}if(!_.ok){let ne=null;try{ne=await _.json()}catch{ne=null}let ce=ne&&typeof ne=="object"&&ne.detail?String(ne.detail):`\u4F3A\u670D\u5668\u56DE\u61C9 ${_.status}\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002`;throw new Dt(ce,_.status,ne)}if(!_.body)throw new Dt("\u4F3A\u670D\u5668\u6C92\u6709\u56DE\u50B3\u53EF\u8B80\u53D6\u7684\u6D41\u7A0B\u4E32\u6D41\u3002",0,null);let L=_.body.getReader(),M=new TextDecoder,w="",D=null,Q=null;try{for(;;){let{value:ne,done:ce}=await L.read();if(ce)break;w+=M.decode(ne,{stream:!0});let ee=w.indexOf(`

`);for(;ee>=0;){let P=w.slice(0,ee).replace(/\r/g,"");w=w.slice(ee+2);let S="message",C=[];for(let J of P.split(`
`))J.startsWith("event:")?S=J.slice(6).trim():J.startsWith("data:")&&C.push(J.slice(5).trimStart());if(C.length){let J=null;try{J=JSON.parse(C.join(`
`))}catch{J=null}if(J)if(S==="step"&&typeof a=="function")try{a(J)}catch{}else if(S==="partial"){if(typeof n=="function")try{n(J)}catch{}}else if(S==="queued"){if(typeof i=="function")try{i(J)}catch{}}else if(S==="token"){if(typeof o=="function")try{o(String(J.text||""))}catch{}}else if(S==="token_reset"){if(typeof c=="function")try{c()}catch{}}else S==="result"?D=J:S==="error"&&(Q=new Dt(J.message||J.detail||"RAG \u6D41\u7A0B\u5931\u6557\u3002",0,J))}ee=w.indexOf(`

`)}}}finally{try{await L.cancel()}catch{}h&&window.clearTimeout(h)}if(Q)throw Q;if(!D)throw new Dt("\u6D41\u7A0B\u4E32\u6D41\u7D50\u675F\uFF0C\u4F46\u6C92\u6709\u6536\u5230\u6700\u7D42\u56DE\u7B54\u3002",0,null);let N=Math.round(performance.now()-p);return rc({request_id:m,route:`${window.location.pathname}${window.location.hash||""}`,total_ms:N,render_ms:0,status:"success"}),D&&typeof D=="object"&&(D._client_request_id=m),D}};var Jt="Judgment\uFF5C\u91D1\u878D\u6CD5\u5F8B\u5224\u6C7A RAG AI \u667A\u6167\u5206\u6790\u5E73\u53F0";var Eu={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},ju={operational:{label:"\u6B63\u5E38",tone:"ok"},success:{label:"\u6210\u529F",tone:"ok"},ok:{label:"\u6B63\u5E38",tone:"ok"},healthy:{label:"\u6B63\u5E38",tone:"ok"},degraded:{label:"\u964D\u7D1A",tone:"warn"},warning:{label:"\u6CE8\u610F",tone:"warn"},empty:{label:"\u7121\u8CC7\u6599",tone:"warn"},no_change:{label:"\u7121\u8B8A\u66F4",tone:"info"},running:{label:"\u57F7\u884C\u4E2D",tone:"info"},pending:{label:"\u7B49\u5F85",tone:"idle"},skipped:{label:"\u7565\u904E",tone:"idle"},partial:{label:"\u90E8\u5206\u6210\u529F",tone:"warn"},preview:{label:"\u9810\u89BD\u6A21\u5F0F",tone:"info"},retrieval_only:{label:"\u50C5\u6AA2\u7D22\u7D50\u679C",tone:"warn"},not_indexed:{label:"\u5C1A\u672A\u7D22\u5F15",tone:"warn"},missing_query:{label:"\u7B49\u5F85\u67E5\u8A62",tone:"idle"},client_side:{label:"\u700F\u89BD\u5668\u7AEF",tone:"info"},not_configured:{label:"\u672A\u8A2D\u5B9A",tone:"idle"},unavailable:{label:"\u96E2\u7DDA",tone:"danger"},failed:{label:"\u5931\u6557",tone:"danger"},error:{label:"\u932F\u8AA4",tone:"danger"}},Nu={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"},Cu={ok:"is-ok",warn:"is-warn",danger:"is-danger",info:"is-idle",idle:"is-idle"},oc={search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',send:'<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',refresh:'<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 4v5.5H15"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',share:'<path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 8H7.5a2.5 2.5 0 1 1 0-5H12"/><path d="M12 8h4.5a2.5 2.5 0 1 0 0-5H12"/>',check:'<path d="m5 12 4.2 4.2L19 6.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',upload:'<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',external:'<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',message:'<path d="M21 12a8.5 8.5 0 0 1-8.5 8.5H6l-3 2 1.3-4.2A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',thumbUp:'<path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Z"/><path d="M7 10.5 11.2 3a2.2 2.2 0 0 1 3.6 2.3L13.5 9H19a2 2 0 0 1 2 2.4l-1.4 6.8A2.2 2.2 0 0 1 17.4 20H7"/>',thumbDown:'<path d="M7 14V4H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3Z"/><path d="M7 13.5 11.2 21a2.2 2.2 0 0 0 3.6-2.3L13.5 15H19a2 2 0 0 0 2-2.4l-1.4-6.8A2.2 2.2 0 0 0 17.4 4H7"/>',history:'<path d="M3.2 12a8.8 8.8 0 1 0 2.8-6.3L3.2 8.5"/><path d="M3 3.5v5h5"/><path d="M12 7.5V12l3 1.8"/>',database:'<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/><path d="M4.5 11.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',layers:'<path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z"/><path d="m3 12.2 9 4.8 9-4.8"/><path d="m3 16.7 9 4.8 9-4.8"/>',cube:'<path d="m12 2.8 8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4L12 2.8Z"/><path d="m3.8 7.4 8.2 4.6 8.2-4.6"/><path d="M12 12v9.2"/>',browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M6.5 6.5h.01"/>',download:'<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',chevronLeft:'<path d="m14.5 5-7 7 7 7"/>',chevronRight:'<path d="m9.5 5 7 7-7 7"/>',chevronDown:'<path d="m5 9 7 7 7-7"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',alert:'<path d="M12 3 2.5 20.5h19L12 3Z"/><path d="M12 9v4.5"/><path d="M12 17.5h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',sparkles:'<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/>',sliders:'<path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',palette:'<path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10h-4Z"/><circle cx="7.5" cy="10.5" r=".8" fill="currentColor" stroke="none"/><circle cx="10" cy="6.8" r=".8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="6.8" r=".8" fill="currentColor" stroke="none"/>',server:'<rect x="3" y="4" width="18" height="6" rx="1.6"/><rect x="3" y="14" width="18" height="6" rx="1.6"/><path d="M7 7h.01M7 17h.01"/>',brain:'<path d="M9.7 4.2a2.8 2.8 0 0 0-3 2.8 2.8 2.8 0 0 0-1.1 5.2A2.9 2.9 0 0 0 7.8 18a2.9 2.9 0 0 0 3.9 2V4.2a2.8 2.8 0 0 0-2 0Z"/><path d="M14.3 4.2a2.8 2.8 0 0 1 3 2.8 2.8 2.8 0 0 1 1.1 5.2A2.9 2.9 0 0 1 16.2 18a2.9 2.9 0 0 1-3.9 2"/>',cloud:'<path d="M7 18.5h10.5a3.5 3.5 0 0 0 .4-7 5.5 5.5 0 0 0-10.6-1.3A4.2 4.2 0 0 0 7 18.5Z"/>',code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',play:'<path d="M7 4.5v15l13-7.5-13-7.5Z"/>',file:'<path d="M6 2.8h8l4.5 4.5v13.9H6V2.8Z"/><path d="M14 2.8V7.5h5"/>',activity:'<path d="M3 12h4l2.2-5 4.1 10 2.2-5H21"/>',shield:'<path d="M12 2.8 20 6v6c0 4.7-3.2 8-8 9.2C7.2 20 4 16.7 4 12V6l8-3.2Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',terminal:'<path d="m5 7 5 5-5 5"/><path d="M12 17h7"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',link:'<path d="M10 13a5 5 0 0 0 7.1 0l1.4-1.4a5 5 0 0 0-7.1-7.1L10.2 5.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-1.4 1.4a5 5 0 0 0 7.1 7.1l1.2-1.2"/>',grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',pin:'<path d="M9 3.5h6l-1.1 5 2.6 2.6v2.4H7.5v-2.4L10.1 8.5 9 3.5Z"/><path d="M12 13.5v7"/>',more:'<circle cx="4.2" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="19.8" cy="12" r="2.6" fill="currentColor" stroke="none"/>',folder:'<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.7l2 2H18a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5v-9Z"/>',cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5z"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'};function r(e){return String(e??"").replace(/[&<>"']/g,t=>Eu[t])}function Xt(e,t="#"){let s=String(e??"").trim();if(!s)return t;if(s.startsWith("#"))return s;if(s.startsWith("//")||s.startsWith("/\\"))return t;if(s.startsWith("/"))return s;try{let a=new URL(s,window.location.origin);return["http:","https:"].includes(a.protocol)?s:t}catch{return t}}function g(e,t=16,s=""){let a=oc[e]||oc.info;return`<svg${s?` class="${r(s)}"`:""} width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a}</svg>`}function d(e,t="\u2014"){if(e==null||e==="")return t;let s=Number(e);return Number.isFinite(s)?new Intl.NumberFormat("zh-TW").format(s):t}function Oe(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";let s=["B","KB","MB","GB","TB"],a=0;for(;t>=1024&&a<s.length-1;)t/=1024,a+=1;return a===0?`${t.toFixed(0)} B`:`${t.toFixed(1)} ${s[a]}`}function di(e){if(e instanceof Date)return e;if(typeof e=="number"){let n=new Date(e);return Number.isNaN(n.getTime())?null:n}let t=String(e??"").trim();if(!t)return null;if(/^\d{8}$/.test(t))return new Date(Number(t.slice(0,4)),Number(t.slice(4,6))-1,Number(t.slice(6,8)));let s=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(t),a=new Date(s?`${t}Z`:t);return Number.isNaN(a.getTime())?null:a}function _s(e){let t=di(e);return t?new Intl.DateTimeFormat("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit"}).format(t):e?r(e):"\u2014"}function _e(e){let t=di(e);return t?new Intl.DateTimeFormat("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1}).format(t):e?r(e):"\u2014"}function sn(e){let t=di(e);if(!t)return"";let s=Date.now()-t.getTime();return s<45e3?"\u525B\u525B":s<36e5?`${Math.max(1,Math.round(s/6e4))} \u5206\u9418\u524D`:s<864e5?`${Math.round(s/36e5)} \u5C0F\u6642\u524D`:s<6048e5?`${Math.round(s/864e5)} \u5929\u524D`:_s(t)}function Me(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";if(t<1e3)return`${Math.round(t)} ms`;if(t<6e4)return`${(t/1e3).toFixed(1)} s`;let s=Math.floor(t/6e4),a=Math.round(t%6e4/1e3);return`${s}m ${a}s`}function ps(e){return ju[e]||{label:e?String(e):"\u672A\u77E5",tone:"idle"}}function De(e,t){let s=ps(e);return`<span class="badge ${Nu[s.tone]}"><span class="status-dot ${Cu[s.tone]}"></span>${r(t||s.label)}</span>`}function Ru(e){return e==="law"?'<span class="badge badge-info">\u6CD5\u898F</span>':e==="order"?'<span class="badge badge-neutral">\u547D\u4EE4</span>':e?`<span class="badge badge-neutral">${r(e)}</span>`:'<span class="cell-empty">\u2014</span>'}function Bn(e,t){let s=String(e??"");return s.length>t?`${s.slice(0,t)}\u2026`:s}function zn(e,t="text"){if(e==null||e==="")return'<span class="cell-empty">\u2014</span>';switch(t){case"boolean":return e?'<span class="badge badge-ok">\u662F</span>':'<span class="badge badge-neutral">\u5426</span>';case"status":return De(String(e));case"source":return Ru(String(e));case"number":return`<span class="mono">${d(e)}</span>`;case"duration":return`<span class="mono">${Me(e)}</span>`;case"datetime":return`<span class="mono">${_e(e)}</span>`;case"date":return`<span class="mono">${_s(e)}</span>`;case"url":{let s=String(e),a=Bn(s.replace(/^https?:\/\//,""),46);return`<span class="cell-url"><a href="${r(Xt(s))}" target="_blank" rel="noopener noreferrer" title="${r(s)}">${g("external",10)}${r(a)}</a></span>`}case"mono":{let s=String(e);return`<span class="cell-mono cell-truncate" title="${r(s)}">${r(Bn(s,54))}</span>`}case"longtext":{let s=String(e);return`<span class="cell-truncate" title="${r(s)}">${r(Bn(s,100))}</span>`}default:{let s=String(e);return`<span class="cell-truncate" title="${r(s)}">${r(Bn(s,90))}</span>`}}}function Fe({tone:e="info",title:t,text:s,iconName:a="info"}){let n=e==="ok"?"check":e==="danger"||e==="warn"?"alert":"i";return`<div class="notice notice-${e}" role="status">
    <span class="notice-icon" aria-hidden="true">${n==="i"?"i":g(n,12)}</span>
    <div class="notice-body">
      ${t?`<strong>${r(t)}</strong>`:""}
      ${s?`<p>${s}</p>`:""}
    </div>
  </div>`}function pt({iconName:e="search",title:t,text:s="",actions:a="",className:n=""}){return`<div class="empty-state ${n}">
    <span class="empty-icon">${g(e,24)}</span>
    <div class="empty-state-copy">
      <h3 class="empty-title">${r(t)}</h3>
      ${s?`<p class="empty-text">${s}</p>`:""}
      ${a?`<div class="empty-actions">${a}</div>`:""}
    </div>
  </div>`}function qe(e,t,s="\u8655\u7406\u4E2D\u2026"){e&&(t?(e.dataset.idleHtml||(e.dataset.idleHtml=e.innerHTML),e.disabled=!0,e.classList.add("is-loading"),e.innerHTML=`<span class="spinner" aria-hidden="true"></span><span>${r(s)}</span>`):(e.disabled=!1,e.classList.remove("is-loading"),e.dataset.idleHtml&&(e.innerHTML=e.dataset.idleHtml,delete e.dataset.idleHtml)))}function q(e,t="info",s=4200,a={}){let n=document.getElementById("toast-region");if(!n)return null;let{detail:i="",actionLabel:o="",onAction:c=null}=a&&typeof a=="object"?a:{},l={info:"i",ok:"\u2713",warn:"!",danger:"\xD7"},u=document.createElement("div");u.className=`toast toast-${t}`,u.setAttribute("role",t==="danger"?"alert":"status"),u.innerHTML=`<span class="toast-mark" aria-hidden="true">${l[t]||"i"}</span>
    <div class="toast-body">${r(e)}${i?`<span class="toast-detail">${r(i)}</span>`:""}</div>
    ${o?`<button class="toast-action" type="button">${r(o)}</button>`:""}
    <button class="toast-close" type="button" aria-label="\u95DC\u9589\u901A\u77E5">\xD7</button>`;let v=()=>{u.isConnected&&(u.classList.add("is-leaving"),window.setTimeout(()=>u.remove(),190))};u.querySelector(".toast-close").addEventListener("click",v);let h=u.querySelector(".toast-action");return h&&typeof c=="function"&&h.addEventListener("click",b=>{b.preventDefault(),c(),v()}),n.appendChild(u),s>0&&window.setTimeout(v,s),u}async function Ws(e){try{return await navigator.clipboard.writeText(e),!0}catch{let s=document.createElement("textarea");s.value=e,s.setAttribute("readonly",""),s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.select();let a=!1;try{a=document.execCommand("copy")}catch{a=!1}return s.remove(),a}}function Vt(e,t,s="text/plain;charset=utf-8"){let a=new Blob([t],{type:s}),n=URL.createObjectURL(a),i=document.createElement("a");i.href=n,i.download=e,document.body.appendChild(i),i.click(),i.remove(),window.setTimeout(()=>URL.revokeObjectURL(n),1e3)}function Os(e,t){try{let s=JSON.parse(window.localStorage.getItem(e)||"null");return!s||!Object.prototype.hasOwnProperty.call(s,"value")||Date.now()-Number(s.saved_at||0)>t?null:s.value}catch{return null}}function Ts(e,t){try{window.localStorage.setItem(e,JSON.stringify({value:t,saved_at:Date.now()}))}catch{}}function Zt(e,t=[],s="overview"){let a=window.location.hash.replace(/^#\/?/,"").trim(),[n,i]=a.split("/");return n!==e?s:(t instanceof Set?t:new Set(t||[])).has(i)?i:s}function Lt(e,t){let s=String(t||"").trim()||"overview",a=`#/${e}/${s}`;window.location.hash!==a&&window.history.replaceState(null,"",a),window.dispatchEvent(new CustomEvent("judgment:subnav-sync",{detail:{route:e,tab:s}}))}function lc({name:e,label:t,value:s=4}={}){let a=Math.max(1,Math.min(5,Math.round(Number(s)||4)));return`<div class="field qb-score-field" data-score-field>
    <span class="field-label">${r(t||"")}</span>
    <div class="qb-score-cells" role="radiogroup" aria-label="${r(t||"")}\u5206\u6578">
      ${[1,2,3,4,5].map(n=>`<button class="qb-score-cell${n===a?" is-active":""}" type="button" role="radio" aria-checked="${n===a?"true":"false"}" data-score-cell data-score="${n}" aria-label="${r(t||"")} ${n} \u5206">${n}</button>`).join("")}
    </div>
    <input type="hidden" name="${r(e||"")}" value="${a}" data-score-input />
  </div>`}function Fn(){Fn.installed||(Fn.installed=!0,document.addEventListener("click",e=>{let t=e.target.closest?.("[data-score-cell]");if(!t)return;let s=t.closest("[data-score-field]");if(!s)return;let a=Math.max(1,Math.min(5,Math.round(Number(t.dataset.score)||0)));s.querySelectorAll("[data-score-cell]").forEach(i=>{let o=Number(i.dataset.score)===a;i.classList.toggle("is-active",o),i.setAttribute("aria-checked",o?"true":"false")});let n=s.querySelector("[data-score-input]");n&&(n.value=String(a))}))}var cc=["[data-demo-lock-tooltip]","[data-tooltip]","[data-rag-wf-tip]","[data-stage-key]"].join(", ");function Hn(){if(Hn.installed)return;Hn.installed=!0;let e=null,t=0,s=null,a="",n=null,i=()=>(e?.isConnected||(e=document.createElement("div"),e.className="site-tooltip",e.id="site-tooltip",e.setAttribute("role","tooltip"),e.hidden=!0,document.body.appendChild(e)),e),o=()=>{s?.isConnected&&n!==null&&!s.hasAttribute("title")&&s.setAttribute("title",n),n=null},c=()=>{t&&(window.clearTimeout(t),t=0),o(),s=null,a="",e&&(e.hidden=!0,e.textContent="")},l=h=>{if(!e)return;let b=h.getBoundingClientRect(),p=e.getBoundingClientRect(),m=8,y=8,_=b.left+b.width/2-p.width/2;_=Math.max(y,Math.min(_,window.innerWidth-p.width-y));let L=b.bottom+m;L+p.height>window.innerHeight-y&&(L=b.top-p.height-m),L=Math.max(y,Math.min(L,window.innerHeight-p.height-y)),e.style.left=`${Math.round(_)}px`,e.style.top=`${Math.round(L)}px`},u=()=>{if(t=0,!s?.isConnected||!a){c();return}s.hasAttribute("title")&&(n=s.getAttribute("title"),s.removeAttribute("title"));let h=i();h.textContent=a,h.hidden=!1,l(s)},v=h=>{if(h===s)return;c();let b=String(h.getAttribute("title")||"").trim();b&&(s=h,a=b,t=window.setTimeout(u,100))};document.addEventListener("pointerover",h=>{let b=h.target.closest?.("[title]");if(!b){s&&!s.contains(h.target)&&c();return}if(b!==s){if(b.closest?.(cc)){c();return}v(b)}}),document.addEventListener("pointerout",h=>{if(!s)return;let b=h.relatedTarget;b instanceof Node&&s.contains(b)||c()}),document.addEventListener("focusin",h=>{let b=h.target.closest?.("[title]");!b||b.closest?.(cc)||b!==s&&v(b)}),document.addEventListener("focusout",c),window.addEventListener("scroll",c,{capture:!0,passive:!0}),window.addEventListener("resize",c)}var uc=["rag","data","quality","performance","processing","status"],Qn={rag:"RAG \u63D0\u554F",data:"\u8CC7\u6599\u5EAB",quality:"\u8CC7\u6599\u54C1\u8CEA",performance:"\u6548\u80FD\u5831\u8868",processing:"\u8CC7\u6599\u8655\u7406",status:"\u7CFB\u7D71\u72C0\u614B"},Xe={loaded:!1,admin:!1,enabled:!1,features:{},expiresAt:null,reason:"",me:null},pc="judgment.demo_context.v1",Iu=300*1e3;function mc(){try{let e=JSON.parse(window.localStorage.getItem(pc)||"null");return!e||typeof e!="object"||Date.now()-Number(e.saved_at||0)>Iu||typeof e.admin!="boolean"?null:e}catch{return null}}function gc(e){return e&&(Xe.admin=!!e.admin,Xe.enabled=!!e.enabled,Xe.features=e.features||{},Xe.expiresAt=e.expiresAt||null,Xe.reason=e.reason||"",Xe.me=e.me||null,Xe.loaded=!0),Xe}function Pu(){try{window.localStorage.setItem(pc,JSON.stringify({admin:Xe.admin,enabled:Xe.enabled,features:Xe.features,expiresAt:Xe.expiresAt,reason:Xe.reason,me:Xe.me,saved_at:Date.now()}))}catch{}}function Ds(){return!!Xe.admin}function ms(){return!Xe.admin}function Ks(){return!!Xe.enabled}function Ys(e){return Xe.admin?!0:e==="home"?Xe.enabled:!!(Xe.enabled&&Xe.features?.[e])}function Ou(e){return Qn[e]||e}function Jn(e){if(!e)return"\u2014";let t=Date.parse(e);if(!Number.isFinite(t))return"\u2014";let s=Math.max(0,Math.round((t-Date.now())/1e3));if(s<=0)return"\u5DF2\u5230\u671F";let a=Math.floor(s/3600),n=Math.floor(s%3600/60);return a>0?`${a} \u5C0F\u6642 ${n} \u5206`:`${Math.max(1,n)} \u5206`}async function Vn(){let e=await Promise.allSettled([H.authMe()]),t=e[0].status==="fulfilled"?e[0].value:null,s=t?.demo||await H.demoStatus().catch(()=>null);return Xe.admin=!!t?.admin,Xe.enabled=!!s?.enabled,Xe.features=s?.features||{},Xe.expiresAt=s?.expires_at||null,Xe.reason=s?.reason||"",Xe.me=t,Xe.loaded=!0,Xe.admin&&(Xe.enabled=!1),Pu(),Xe}function ga(){let e=!Xe.admin,t=!!Xe.enabled;document.body.classList.toggle("is-demo-visitor",e&&t),document.body.classList.toggle("is-demo-closed",e&&!t),document.body.classList.toggle("is-admin",Xe.admin),document.querySelectorAll(".nav-link[data-route]").forEach(a=>{let n=a.dataset.route||"";if(!e||n==="requirements"){a.hidden=!1;return}if(n==="tests"){a.hidden=!0;return}a.hidden=!Xe.enabled||!Ys(n)}),document.querySelectorAll("[data-nav-group]").forEach(a=>{let n=a.querySelector(".nav-link[data-route]");n&&(a.hidden=!!n.hidden)});let s=document.getElementById("demo-banner");s&&(e&&t?(s.hidden=!1,s.innerHTML=`<span class="demo-banner-dot" aria-hidden="true"></span>
      <strong>\u5C55\u793A\u6A21\u5F0F</strong>
      <span>\u5269\u9918 ${r(Jn(Xe.expiresAt))}</span>
      <span class="demo-banner-note">\u53EF\u700F\u89BD\u5B8C\u6574\u8CC7\u6599\u9801\uFF1B\u7BA1\u7406\u64CD\u4F5C\u5DF2\u9396\u5B9A</span>`):(s.hidden=!0,s.innerHTML=""))}function fc(e){e.innerHTML=`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${g("shield",22)}</div>
      <div class="eyebrow">DEMO MODE</div>
      <h1 class="page-title">\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E</h1>
      <p class="page-subtitle">
        \u6B64\u529F\u80FD\u50C5\u5728\u9762\u8A66\u5C55\u793A\u671F\u9593\u958B\u653E\u3002\u9996\u9801\u4ECD\u53EF\u700F\u89BD\uFF1B\u82E5\u4F60\u662F\u7BA1\u7406\u8005\uFF0C\u8ACB\u7531\u53F3\u4E0A\u89D2 Login\u3002
      </p>
      <div class="demo-state-actions">
        <a class="btn btn-secondary" href="https://github.com/solo0920/judgment" target="_blank" rel="noopener noreferrer">\u67E5\u770B\u5C08\u6848</a>
      </div>
    </div>
  </section>`}function ui(e,t){e.innerHTML=`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${g("shield",22)}</div>
      <div class="eyebrow">DEMO MODE</div>
      <h1 class="page-title">\u6B64\u529F\u80FD\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A</h1>
      <p class="page-subtitle">
        ${r(t==="tests"?"\u7CFB\u7D71\u6E2C\u8A66":Ou(t))}\u76EE\u524D\u7531\u7BA1\u7406\u8005\u95DC\u9589\uFF1B\u5C55\u793A\u671F\u9593\u4ECD\u53EF\u5207\u63DB\u5176\u4ED6\u5DF2\u958B\u653E\u529F\u80FD\u3002
      </p>
      <div class="demo-state-actions">
        <a class="btn btn-primary" href="#/home">\u56DE\u5230\u9996\u9801</a>
      </div>
    </div>
  </section>`}function Wn(){return`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${g("shield",22)}</div>
      <div class="eyebrow">ADMIN ONLY</div>
      <h1 class="page-title">\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650</h1>
      <p class="page-subtitle">\u8ACB\u7531\u53F3\u4E0A\u89D2 Login \u4EE5\u7BA1\u7406\u8005 Google \u5E33\u865F\u767B\u5165\u3002</p>
    </div>
  </section>`}function fa(e,t){return`<div class="demo-lock-card">
    <span class="demo-lock-icon">${g("shield",18)}</span>
    <div class="demo-lock-copy">
      <strong>${r(e||"\u6B64\u529F\u80FD\u7531\u7BA1\u7406\u8005\u64CD\u4F5C")}</strong>
      <p>${r(t||"\u5C55\u793A\u6A21\u5F0F\u50C5\u63D0\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u3001\u8A2D\u5B9A\u8207\u7BA1\u7406\u6309\u9215\u5DF2\u9396\u5B9A\u3002")}</p>
      <span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>
    </div>
  </div>`}var Ft=null,an=0,ma=null,ja={x:0,y:0};function Du(){return Ft?.isConnected||(Ft=document.createElement("div"),Ft.className="demo-lock-tooltip",Ft.setAttribute("role","tooltip"),Ft.hidden=!0,document.body.appendChild(Ft)),Ft}function bc(){if(!Ft||Ft.hidden)return;let e=18,t=Ft.getBoundingClientRect(),s=ja.x+e,a=ja.y+14;s+t.width>window.innerWidth-8&&(s=ja.x-t.width-e),a+t.height>window.innerHeight-8&&(a=ja.y-t.height-14),Ft.style.transform=`translate3d(${Math.round(Math.max(8,s))}px, ${Math.round(Math.max(8,a))}px, 0)`}function Bu(e){let t=String(e?.dataset.demoLockTooltip||"").trim();if(!t)return;let s=Du();s.textContent=t,s.hidden=!1,bc()}function Un(){an&&(window.clearTimeout(an),an=0),ma=null,Ft&&(Ft.hidden=!0)}function dc(e,t,s){!e||ma===e||(Un(),ma=e,ja={x:t,y:s},an=window.setTimeout(()=>{an=0,ma===e&&Bu(e)},100))}function Gn(){Gn.installed||(Gn.installed=!0,document.addEventListener("pointerover",e=>{let t=e.target.closest?.("[data-demo-lock-tooltip]");t&&dc(t,e.clientX,e.clientY)}),document.addEventListener("pointermove",e=>{ma&&(ja={x:e.clientX,y:e.clientY},Ft&&!Ft.hidden&&bc())}),document.addEventListener("pointerout",e=>{if(!ma)return;let t=e.relatedTarget;t&&ma.contains?.(t)||Un()}),document.addEventListener("focusin",e=>{let t=e.target.closest?.("[data-demo-lock-tooltip]");if(!t)return;let s=t.getBoundingClientRect();dc(t,s.right,s.top)}),document.addEventListener("focusout",()=>Un()),window.addEventListener("scroll",Un,{capture:!0,passive:!0}))}var pi=`
  <svg class="auth-google-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.35Z"/>
    <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.58A10 10 0 0 0 12 22Z"/>
    <path fill="#FBBC05" d="M6.41 13.92A6 6 0 0 1 6.1 12c0-.67.11-1.32.31-1.92V7.5H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.5l3.35-2.58Z"/>
    <path fill="#EA4335" d="M12 6.04c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.5l3.35 2.58C7.2 7.8 9.4 6.04 12 6.04Z"/>
  </svg>`,Fu={google_not_configured:"Google \u767B\u5165\u5C1A\u672A\u8A2D\u5B9A\uFF0C\u8ACB\u5148\u8A2D\u5B9A GOOGLE_CLIENT_ID \u8207 GOOGLE_CLIENT_SECRET\u3002",state_mismatch:"\u767B\u5165\u6D41\u7A0B\u5DF2\u904E\u671F\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u3002",access_denied:"\u4F60\u53D6\u6D88\u4E86 Google \u767B\u5165\u3002",email_unverified:"\u9019\u500B Google \u5E33\u865F\u7684\u96FB\u5B50\u90F5\u4EF6\u5C1A\u672A\u9A57\u8B49\u3002",not_allowed:"\u9019\u500B Google \u5E33\u865F\u6C92\u6709\u7BA1\u7406\u54E1\u6B0A\u9650\u3002",oauth_failed:"Google \u767B\u5165\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"},$t=null;function Hu(){return us()==="query"?"":ws()}function vc(){let e=Hu(),t=`${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;return qt(`/api/auth/google/start?next=${encodeURIComponent(t)}`,e)}function zu(e){let t=String(e?.name||"").trim();if(t)return t;let s=String(e?.email||"").trim();return s?s.split("@")[0]:"\u5DF2\u767B\u5165"}function Kn(){let e=$t?.querySelector("#auth-menu"),t=$t?.querySelector(".auth-user-trigger, .auth-login-trigger");e&&(e.hidden=!0),t&&t.setAttribute("aria-expanded","false")}function gi(){return document.getElementById("settings-trigger-template")?.innerHTML?.trim()||""}function fi(){$t?.querySelector("#settings-trigger")?.addEventListener("click",()=>{Kn()})}function hc(e,t){t||!e||e.addEventListener("click",s=>{s.preventDefault(),q("Google \u767B\u5165\u5C1A\u672A\u8A2D\u5B9A\uFF0C\u8ACB\u5148\u8A2D\u5B9A GOOGLE_CLIENT_ID \u8207 GOOGLE_CLIENT_SECRET\u3002","warn",5200)})}function Uu(e={}){let t=!!e.google_enabled;$t.innerHTML=`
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
           href="${r(vc())}"
           role="menuitem"
           ${t?"":'aria-disabled="true"'}>
          ${pi}
          <span>\u4EE5 Google \u767B\u5165</span>
        </a>
        ${gi()}
      </div>
    </div>`;let s=$t.querySelector("#auth-demo-trigger"),a=$t.querySelector("#auth-menu");s?.addEventListener("click",n=>{n.stopPropagation();let i=!!a?.hidden;a&&(a.hidden=!i),s.setAttribute("aria-expanded",i?"true":"false")}),hc($t.querySelector("#auth-demo-login"),t),fi()}function $c(e={}){let t=!!e.google_enabled;if(Ks()){Uu(e);return}$t.innerHTML=`
    <div class="auth-user auth-guest">
      <button type="button"
              class="auth-login auth-login-trigger"
              id="auth-login-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="\u958B\u555F\u5E33\u865F\u9078\u55AE"
              title="\u958B\u555F\u5E33\u865F\u9078\u55AE">
        ${pi}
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
           href="${r(vc())}"
           role="menuitem"
           ${t?"":'aria-disabled="true"'}>
          ${pi}
          <span>\u4EE5 Google \u767B\u5165</span>
        </a>
        ${gi()}
      </div>
    </div>`;let s=$t.querySelector("#auth-login-trigger"),a=$t.querySelector("#auth-menu");s?.addEventListener("click",n=>{n.stopPropagation();let i=!!a?.hidden;a&&(a.hidden=!i),s.setAttribute("aria-expanded",i?"true":"false")}),hc($t.querySelector("#auth-login"),t),fi()}function Gu(e){let t=zu(e),s=e?.admin?"Admin":t,a=String(e?.email||""),n=e?.admin?"\u7BA1\u7406\u54E1":"\u4F7F\u7528\u8005";$t.innerHTML=`
    <div class="auth-user">
      <button type="button"
              class="auth-user-trigger"
              id="auth-user-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="\u5DF2\u767B\u5165\uFF1A${r(a||s)}\uFF0C\u958B\u555F\u5E33\u865F\u9078\u55AE"
              title="${r(a||s)}">
        <span class="auth-avatar" aria-hidden="true">${r(s.slice(0,1).toUpperCase()||"A")}</span>
        <span class="auth-user-copy">
          <span class="auth-user-name">${r(s)}</span>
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
          <span class="auth-menu-email">${r(a)}</span>
        </div>
        ${e?.admin?'<a class="auth-menu-item" id="auth-admin-settings" href="#/admin" role="menuitem">\u7BA1\u7406\u8A2D\u5B9A</a>':""}
        ${gi()}
        <button type="button" class="auth-menu-item" id="auth-logout" role="menuitem">
          \u767B\u51FA
        </button>
        <button type="button" class="auth-menu-item auth-menu-item-danger" id="auth-logout-all" role="menuitem">
          \u767B\u51FA\u6240\u6709\u88DD\u7F6E
        </button>
      </div>
    </div>`;let i=$t.querySelector("#auth-user-trigger"),o=$t.querySelector("#auth-menu");i?.addEventListener("click",c=>{c.stopPropagation();let l=!!o?.hidden;o&&(o.hidden=!l),i.setAttribute("aria-expanded",l?"true":"false")}),$t.querySelector("#auth-admin-settings")?.addEventListener("click",()=>{Kn()}),fi(),$t.querySelector("#auth-logout-all")?.addEventListener("click",async c=>{if(!window.confirm("\u9019\u6703\u8B93\u6240\u6709\u88DD\u7F6E\u4E0A\u7684 Google \u767B\u5165\u7ACB\u5373\u5931\u6548\uFF0C\u5305\u542B\u76EE\u524D\u9019\u53F0\u88DD\u7F6E\u3002\u78BA\u5B9A\u8981\u7E7C\u7E8C\u55CE\uFF1F"))return;let l=c.currentTarget;l.disabled=!0,l.textContent="\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u4E2D\u2026";try{await H.authLogoutAll(),q("\u5DF2\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u3002","ok",3e3),await mi(),window.dispatchEvent(new CustomEvent("judgment:auth-changed"))}catch(u){l.disabled=!1,l.textContent="\u767B\u51FA\u6240\u6709\u88DD\u7F6E",q(u.message||"\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u5931\u6557\u3002","danger",5200)}}),$t.querySelector("#auth-logout")?.addEventListener("click",async c=>{let l=c.currentTarget;l.disabled=!0,l.textContent="\u767B\u51FA\u4E2D\u2026";try{await H.authLogout(),q("\u5DF2\u767B\u51FA\u3002","ok",2400),await mi(),window.dispatchEvent(new CustomEvent("judgment:auth-changed"))}catch(u){l.disabled=!1,l.textContent="\u767B\u51FA",q(u.message||"\u767B\u51FA\u5931\u6557\u3002","danger",5200)}})}function bi(e){e?.authenticated?Gu(e):$c(e||{google_enabled:!1})}async function mi(){if($t)try{let e=await H.authMe();e?.authenticated&&Dn(""),bi(e)}catch{$c({google_enabled:!1})}}function Qu(){let e;try{e=new URL(window.location.href)}catch{return}let t=e.searchParams.get("auth"),s=e.searchParams.get("auth_error");!t&&!s||(e.searchParams.delete("auth"),e.searchParams.delete("auth_error"),window.history.replaceState(null,"",`${e.pathname}${e.search}${e.hash}`),t==="ok"?q("\u5DF2\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165\u3002","ok",3600):s&&q(Fu[s]||"Google \u767B\u5165\u5931\u6557\u3002","danger",6e3))}function Yn(e){$t&&bi(e)}function vi({user:e=null}={}){$t=document.getElementById("auth-slot"),$t&&(Qu(),document.addEventListener("click",t=>{t.target.closest(".auth-user")||Kn()}),document.addEventListener("keydown",t=>{t.key==="Escape"&&Kn()}),e?bi(e):mi())}var yc="judgment.theme",hi="claude",Xn=[{id:"claude",name:"Claude",description:"\u6696\u767D\u7D19\u5F35 \xB7 \u9676\u571F\u6A58 \xB7 \u6C89\u7A69\u5C0D\u6BD4",swatches:["#d97757","#141413","#faf9f5"],metaColor:"#faf9f5",metaColorDark:"#1f1e1d"},{id:"vercel",name:"Vercel",description:"\u9ED1\u767D\u7CBE\u6E96 \xB7 Geist \xB7 \u5E7E\u4F55\u7559\u767D",swatches:["#0070f3","#171717","#fafafa"],metaColor:"#ffffff"},{id:"apple",name:"Apple",description:"SF Pro \xB7 \u5927\u5713\u89D2 \xB7 \u6C89\u6D78\u7559\u767D",swatches:["#0066cc","#1d1d1f","#f5f5f7"],metaColor:"#fbfbfd"},{id:"meta",name:"Meta",description:"Optimistic \xB7 \u660E\u4EAE\u85CD \xB7 \u81A0\u56CA\u5143\u4EF6",swatches:["#0064e0","#0091ff","#f1f4f7"],metaColor:"#ffffff"},{id:"nvidia",name:"NVIDIA",description:"GPU \u7DA0 \xB7 \u9ED1\u5E95 \xB7 \u92B3\u5229\u76F4\u89D2",swatches:["#76b900","#000000","#f7f7f7"],metaColor:"#000000"},{id:"ibm",name:"IBM",description:"Carbon \xB7 Plex Sans \xB7 \u4F01\u696D\u85CD",swatches:["#0f62fe","#161616","#f4f4f4"],metaColor:"#161616"},{id:"stripe",name:"Stripe",description:"\u7D2B\u975B\u6F38\u5C64 \xB7 \u7CBE\u5BC6\u91D1\u878D\u611F",swatches:["#635bff","#ea2261","#f6f9fc"],metaColor:"#ffffff"},{id:"linear",name:"Linear",description:"\u6DF1\u7A7A\u9ED1 \xB7 \u975B\u7D2B \xB7 \u6975\u7C21\u7DDA\u689D",swatches:["#17171d","#5e6ad2","#e8e8ec"],metaColor:"#010102"},{id:"figma",name:"Figma",description:"\u591A\u5F69\u8272\u584A \xB7 \u5354\u4F5C\u611F \xB7 \u85CD\u8272\u7126\u9EDE",swatches:["#0d99ff","#a259ff","#0acf83"],metaColor:"#ffffff"},{id:"notion",name:"Notion",description:"\u6696\u767D\u7D19\u5F35 \xB7 \u896F\u7DDA\u6A19\u984C \xB7 \u77E5\u8B58\u5EAB",swatches:["#0075de","#191918","#f7f6f3"],metaColor:"#ffffff"},{id:"openai",name:"OpenAI",description:"\u6696\u7070\u756B\u5E03 \xB7 \u9ED1\u8272\u884C\u52D5 \xB7 \u7DA0\u8272\u8A0A\u865F",swatches:["#10a37f","#0d0d0d","#f9f9f7"],metaColor:"#f9f9f7"}],$i=new Map(Xn.map(e=>[e.id,e]));function Ju(e){return $i.has(e)}function yi(e){return $i.get(e)||$i.get(hi)}function Zn(){try{let e=window.localStorage.getItem(yc);return Ju(e)?e:hi}catch{return hi}}function wi(e,{persist:t=!0}={}){let s=yi(e);document.documentElement.dataset.theme=s.id;let a=document.getElementById("theme-color-meta");if(a){let n=document.documentElement.dataset.appearance==="dark";a.setAttribute("content",n&&s.metaColorDark||s.metaColor)}if(document.querySelectorAll(".theme-option").forEach(n=>{let i=n.dataset.themeId===s.id;n.classList.toggle("is-active",i),n.setAttribute("aria-checked",i?"true":"false")}),t)try{window.localStorage.setItem(yc,s.id)}catch{}return window.dispatchEvent(new CustomEvent("judgment:theme",{detail:{theme:s.id}})),s}var er="judgment.fontSizes.v1",Ai="judgment.appearance",Ac=new Set(["light","dark","system"]),wc="system",nn=window.matchMedia("(prefers-color-scheme: dark)"),Vu="font-size",js=10,on=[{id:"page-title",label:"\u9801\u9762\u6A19\u984C",hint:"\u5404\u9801\u6700\u4E0A\u65B9\u7684 h1 \u6A19\u984C",selectors:[".page-title"],defaultPx:40,min:20,max:72},{id:"home-title",label:"\u9996\u9801\u4E3B\u8996\u89BA\u6A19\u984C",hint:"\u9996\u9801\u6700\u5927\u7684\u4E3B\u6A19\u984C",selectors:[".home-title"],defaultPx:88,min:40,max:140},{id:"section-title",label:"\u5340\u584A\u6A19\u984C",hint:"\u5831\u8868\u3001\u5361\u7247\u8207\u5340\u584A\u6A19\u984C",selectors:[".section-title",".report-title",".side-card-title",".filter-title",".tests-card-title",".status-sidebar-title",".judgment-dialog-head h2"],defaultPx:16,min:js,max:36},{id:"body",label:"\u5167\u6587\u8207\u8AAA\u660E",hint:"\u6BB5\u843D\u3001\u56DE\u7B54\u3001\u8AAA\u660E\u8207\u6458\u8981\u6587\u5B57",selectors:[".answer-text",".page-subtitle",".report-sub",".home-lead",".empty-text",".notice-body p",".citation-snippet",".side-card-body",".detail-list",".field-help",".report-empty-inline",".processing-section-sub",".summary-value-text",".status-summary",".warnings",".law-dialog-warning"],defaultPx:14,min:js,max:28},{id:"table",label:"\u8868\u683C\u5167\u5BB9",hint:"\u8CC7\u6599\u8868\u683C\u7684\u8868\u982D\u8207\u5132\u5B58\u683C",selectors:[".data-table th",".data-table td"],defaultPx:12,min:js,max:24},{id:"meta",label:"\u6A19\u7C64\u8207\u8F14\u52A9\u6587\u5B57",hint:"badge\u3001chip\u3001\u6B04\u4F4D\u6A19\u7C64\u8207 metadata",selectors:[".badge",".chip",".citation-meta",".citation-index",".answer-section-label",".report-kicker",".report-section-title",".eyebrow",".field-label",".summary-label",".metric-label",".footer-bottom",".nav-update-badge"],defaultPx:10,min:js,max:20},{id:"button",label:"\u6309\u9215\u8207\u5C0E\u89BD",hint:"\u64CD\u4F5C\u6309\u9215\u3001\u9801\u9996\u5C0E\u89BD\u8207\u9023\u7D50",selectors:[".btn",".nav-link",".page-btn",".law-link",".judgment-link",".theme-option-name",".theme-option-desc"],defaultPx:13,min:js,max:24},{id:"form",label:"\u8868\u55AE\u8207\u8F38\u5165",hint:"\u8F38\u5165\u6846\u3001\u4E0B\u62C9\u9078\u55AE\u8207 textarea",selectors:["input","textarea","select",".input",".field-input"],defaultPx:14,min:js,max:28},{id:"mono",label:"\u7A0B\u5F0F\u78BC\u8207\u6578\u503C",hint:"\u7B49\u5BEC\u6587\u5B57\u3001\u67E5\u8A62\u8A9E\u53E5\u8207\u7D71\u8A08\u6578\u503C",selectors:[".mono",".cell-mono",".cell-number",".query-code","code",".metric-value",".summary-value",".perf-stat-value",".mini-stat-value"],defaultPx:13,min:js,max:30},{id:"law-page",label:"\u6CD5\u898F\u689D\u6587\uFF08\u9801\u9762\uFF09",hint:"\u6CD5\u898F\u6AA2\u7D22\u7D50\u679C\u8207\u6CD5\u898F\u4F86\u6E90\u5361\u689D\u6587",selectors:[".law-answer-article-text",".law-answer-article-no",".law-source-article-text",".law-source-article-no",".law-article-text",".law-article-no"],excludeAncestors:[".law-dialog"],defaultPx:12,min:js,max:28},{id:"law-dialog",label:"\u6CD5\u898F\u689D\u6587\uFF08\u5F48\u51FA\u8996\u7A97\uFF09",hint:"\u6309\u4E0B\u689D\u6587\u5F8C\u958B\u555F\u7684\u6CD5\u898F dialog",selectors:[".law-dialog .law-article-text",".law-dialog .law-article-no",".law-dialog .law-chapter"],defaultPx:16,min:js,max:32},{id:"judgment-dialog",label:"\u5224\u6C7A\u5168\u6587\uFF08\u5F48\u51FA\u8996\u7A97\uFF09",hint:"\u5224\u6C7A\u539F\u6587 dialog \u7684\u5168\u6587\u5340\u584A",selectors:[".judgment-dialog-text"],defaultPx:23,min:12,max:48}],Ca=new Map(on.map(e=>[e.id,e])),rn=new WeakMap,Bs=Tc(),Wt={...Bs},Ns=Lc(),_i=new Set,Na=null,Ht=null,ba=null,_c=null,Xs=Vu,Zs=!1,ki=null,Si=!1,tr="";function qc(e,t,s){return Math.min(s,Math.max(t,e))}function qi(e){return Math.round(e*10)/10}function ar(e){return Number.isInteger(e)?String(e):e.toFixed(1)}function Lc(){try{let e=window.localStorage.getItem(Ai);return Ac.has(e)?e:wc}catch{return wc}}function Wu(){return Ns==="system"?nn.matches?"dark":"light":Ns}function Mc(){document.querySelectorAll("[data-appearance-option]").forEach(e=>{let t=e.dataset.appearanceOption===Ns;e.classList.toggle("is-active",t),e.setAttribute("aria-pressed",t?"true":"false")})}function sr({persist:e=!1}={}){let t=Wu();document.documentElement.dataset.appearance=t,document.documentElement.dataset.appearanceMode=Ns;let s=document.getElementById("theme-color-meta");if(s){let a=yi(Zn());s.setAttribute("content",t==="dark"&&a.metaColorDark||a.metaColor)}if(Mc(),e)try{window.localStorage.setItem(Ai,Ns)}catch{}}function Ku(e){Ac.has(e)&&(Ns=e,sr({persist:!0}))}function kc(){Ns==="system"&&sr()}typeof nn.addEventListener=="function"?nn.addEventListener("change",kc):typeof nn.addListener=="function"&&nn.addListener(kc);function Tc(){let e=null;try{e=JSON.parse(window.localStorage.getItem(er)||"null")}catch{e=null}if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};for(let s of on){let a=Number(e[s.id]);Number.isFinite(a)&&(t[s.id]=qi(qc(a,s.min,s.max)))}return t}function Yu(){try{return Object.keys(Bs).length?window.localStorage.setItem(er,JSON.stringify(Bs)):window.localStorage.removeItem(er),!0}catch{return!1}}function ln(e){let t=new Set;for(let s of e.selectors)document.querySelectorAll(s).forEach(a=>{a.closest(".settings-sidebar")||Array.isArray(e.excludeAncestors)&&e.excludeAncestors.some(n=>a.closest(n))||t.add(a)});return Array.from(t)}function Ec(){if(!tr)return;let e=Ca.get(tr);if(e)for(let t of ln(e))t.classList.add("font-size-highlight")}function jc(e){if(Ra(),!Ca.get(e))return;tr=e;let s=Ht.querySelector(`.font-size-row[data-font-group="${e}"]`);s&&s.classList.add("is-previewing"),Ec()}function Ra(){tr="",Ht.querySelectorAll(".font-size-row.is-previewing").forEach(e=>e.classList.remove("is-previewing")),document.querySelectorAll(".font-size-highlight").forEach(e=>e.classList.remove("font-size-highlight"))}function Xu(e){if(rn.has(e))return rn.get(e);let t={inline:e.style.fontSize||"",computed:parseFloat(window.getComputedStyle(e).fontSize)||0};return rn.set(e,t),t}function Zu(e){let t=rn.get(e);t&&(t.inline?e.style.fontSize=t.inline:e.style.removeProperty("font-size"))}function ep(e){let t=Wt[e.id];if(!Number.isFinite(t))return;let s=Math.max(js,t);for(let a of ln(e))Xu(a),a.style.fontSize=`${s}px`}function tp(e){for(let t of ln(e))Zu(t)}function ea(){for(let e of _i){let t=Ca.get(e);t&&tp(t)}_i=new Set;for(let e of on)Number.isFinite(Wt[e.id])&&(ep(e),_i.add(e.id));Ec()}function Nc(){ea(),Zs&&Xs==="font-size"&&cn()}function Cc(){Si||(Si=!0,window.requestAnimationFrame(()=>{Si=!1,ea()}))}function sp(){ki||!document.body||(ki=new MutationObserver(e=>{if(Object.keys(Wt).length){for(let t of e)if(t.type==="childList"&&(t.addedNodes.length||t.removedNodes.length)){Cc();return}}}),ki.observe(document.body,{childList:!0,subtree:!0}))}function ap(e){let t=e.filter(s=>typeof s.getClientRects=="function"&&s.getClientRects().length);return t.length?t:e}function np(){let e=on.filter(t=>ln(t).length>0||Number.isFinite(Wt[t.id]));return e.length?e:on}function nr(e){let t=Wt[e.id];if(Number.isFinite(t))return t;let a=ap(ln(e)).map(o=>{let c=rn.get(o);return c&&c.computed?c.computed:parseFloat(window.getComputedStyle(o).fontSize)||0}).filter(o=>o>0).sort((o,c)=>o-c);if(!a.length)return e.defaultPx;let n=Math.floor(a.length/2),i=a.length%2?a[n]:(a[n-1]+a[n])/2;return qi(i)}function rp(){let e=[{id:"font-size",label:"\u5B57\u578B\u5927\u5C0F",hint:"\u8ABF\u6574\u5404\u6587\u5B57\u5340\u584A",glyph:'<span class="settings-option-aa" aria-hidden="true">Aa</span>'},{id:"theme",label:"\u4ECB\u9762\u98A8\u683C",hint:"\u5207\u63DB\u54C1\u724C\u8996\u89BA\u8A9E\u8A00",glyph:g("palette",15)}];ba.innerHTML=e.map(t=>`<button class="settings-option${Xs===t.id?" is-active":""}" type="button" role="tab"
        data-settings-panel="${t.id}"
        aria-selected="${Xs===t.id?"true":"false"}">
        <span class="settings-option-icon">${t.glyph}</span>
        <span class="settings-option-copy">
          <strong>${r(t.label)}</strong>
          <small>${r(t.hint)}</small>
        </span>
        ${g("chevronRight",12,"settings-option-chevron")}
      </button>`).join("")}function cn(){Ra();let e=np(),t=e.map(s=>{let a=ar(nr(s));return`<section class="font-size-row" data-font-group="${s.id}">
      <div class="font-size-row-head">
        <div class="font-size-row-copy">
          <strong>${r(s.label)}</strong>
          <small>${r(s.hint)}</small>
        </div>
        <label class="font-size-number">
          <input class="input font-size-number-input" type="number"
            min="${s.min}" max="${s.max}" step="0.1"
            value="${a}" aria-label="${r(s.label)} font size" />
          <span>px</span>
        </label>
      </div>
      <input class="font-size-slider" type="range"
        min="${s.min}" max="${s.max}" step="0.1" value="${a}"
        aria-label="${r(s.label)} font size slider" />
      <div class="font-size-preview" style="font-size:${a}px">
        \u5B57\u578B\u9810\u89BD Aa 123 \xB7 ${r(s.label)}
      </div>
    </section>`}).join("");Ht.innerHTML=`<div class="settings-panel-head">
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
    </div>`}function ip(){Ra();let e=Zn(),t=Xn.map((n,i)=>{let o=n.swatches.map(c=>`<i style="--swatch:${r(c)}"></i>`).join("");return`<button class="theme-option${n.id===e?" is-active":""}" type="button" role="menuitemradio"
      data-theme-id="${r(n.id)}"
      data-theme="${r(n.id)}"
      aria-checked="${n.id===e?"true":"false"}">
      <span class="theme-option-index">${String(i+1).padStart(2,"0")}</span>
      <span class="theme-option-body">
        <span class="theme-option-name">${r(n.name)}</span>
        <span class="theme-option-desc">${r(n.description)}</span>
      </span>
      <span class="theme-option-active-preview" aria-hidden="true">
        ${g("sliders",11)}
        <span>\u4F5C\u7528\u4E2D</span>
        <span class="theme-option-active-preview-badge">2</span>
      </span>
      <span class="theme-option-swatches" aria-hidden="true">${o}</span>
      <span class="theme-option-check" aria-hidden="true">${g("check",14)}</span>
    </button>`}).join(""),a=`<div class="appearance-switch" role="group" aria-label="\u660E\u6697\u6A21\u5F0F">
    ${[{id:"system",label:"\u7CFB\u7D71"},{id:"light",label:"\u660E\u4EAE"},{id:"dark",label:"\u6697\u8272"}].map(n=>`<button class="appearance-option${Ns===n.id?" is-active":""}" type="button"
          data-appearance-option="${n.id}"
          aria-pressed="${Ns===n.id?"true":"false"}"
          title="${n.id==="system"?"\u8DDF\u96A8\u7CFB\u7D71\u660E\u6697":`${n.label}\u6A21\u5F0F`}">${n.label}</button>`).join("")}
  </div>`;Ht.innerHTML=`<div class="settings-panel-head">
      <div>
        <h3>\u4ECB\u9762\u98A8\u683C</h3>
        <p>\u9078\u64C7\u4E3B\u63A7\u53F0\u7684\u54C1\u724C\u8996\u89BA\u8A9E\u8A00\uFF1B\u4E3B\u984C\u6703\u7ACB\u5373\u5957\u7528\u4E26\u4FDD\u7559\u3002</p>
      </div>
      <div class="settings-panel-head-actions">
        <span class="badge badge-info">${Xn.length} \u7A2E</span>
        ${a}
      </div>
    </div>
    <div class="settings-theme-list" role="menu" aria-label="\u4ECB\u9762\u98A8\u683C">${t}</div>`,Mc()}function op(){ba.querySelectorAll("[data-settings-panel]").forEach(e=>{let t=e.dataset.settingsPanel===Xs;e.classList.toggle("is-active",t),e.setAttribute("aria-selected",t?"true":"false")})}function Li(e=Xs){Xs=e==="theme"?"theme":"font-size",op(),Xs==="theme"?ip():cn()}function Sc(e,t,s){let a=Number(t);if(!Number.isFinite(a))return;let n=qi(qc(a,e.min,e.max));Wt[e.id]=n;let i=s?.querySelector(".font-size-slider");i&&(i.value=String(n));let o=s?.querySelector(".font-size-preview");o&&(o.style.fontSize=`${n}px`),Cc()}function cp(){Ht.querySelectorAll(".font-size-row").forEach(e=>{let t=Ca.get(e.dataset.fontGroup);if(!t)return;let s=Wt[t.id]??nr(t),a=e.querySelector(".font-size-number-input");a&&(a.value=ar(s));let n=e.querySelector(".font-size-slider");n&&(n.value=String(s));let i=e.querySelector(".font-size-preview");i&&(i.style.fontSize=`${s}px`)})}function xc(e){let t=e.target.closest(".font-size-row");if(!t)return;let s=Ca.get(t.dataset.fontGroup);if(!s)return;let a=e.target.classList.contains("font-size-number-input");if(!(a&&e.target.value==="")){if(e.type==="input"&&a){let n=Number(e.target.value);if(!Number.isFinite(n))return;Sc(s,n,t);return}if(Sc(s,e.target.value,t),e.type==="input"){let n=t.querySelector(".font-size-number-input");n&&document.activeElement!==n&&(n.value=ar(Wt[s.id]??nr(s)))}}}function lp(e){if(!e.target.classList.contains("font-size-number-input"))return;let t=e.target.closest(".font-size-row"),s=t?Ca.get(t.dataset.fontGroup):null;if(!s)return;let a=Wt[s.id]??nr(s);e.target.value=ar(a)}function dp(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||jc(t.dataset.fontGroup)}function up(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||Ra()}function pp(e){let t=e.target.closest(".font-size-row");t&&jc(t.dataset.fontGroup)}function mp(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||Ra()}function gp(e){let t=e.target.closest("[data-settings-panel]");if(t){Li(t.dataset.settingsPanel);return}let s=e.target.closest("[data-settings-action]");if(s){let i=s.dataset.settingsAction;if(i==="save"){Bs={...Wt};let o=Yu();cp(),q(o?"\u5B57\u578B\u5927\u5C0F\u5DF2\u5132\u5B58\u3002":"\u5B57\u578B\u5927\u5C0F\u5DF2\u5957\u7528\uFF0C\u4F46\u700F\u89BD\u5668\u7121\u6CD5\u5132\u5B58\u8A2D\u5B9A\u3002",o?"ok":"warn");return}if(i==="cancel"){Wt={...Bs},ea(),cn(),q("\u5DF2\u53D6\u6D88\u672A\u5132\u5B58\u7684\u5B57\u578B\u8B8A\u66F4\u3002","info");return}i==="reset"&&(Wt={},ea(),cn(),q("\u5DF2\u56DE\u5FA9\u9810\u8A2D\u5B57\u578B\uFF1B\u6309\u300C\u5132\u5B58\u300D\u4FDD\u7559\u8B8A\u66F4\u3002","info"));return}let a=e.target.closest("[data-appearance-option]");if(a){Ku(a.dataset.appearanceOption);return}let n=e.target.closest(".theme-option");n&&wi(n.dataset.themeId)}function Rc(){return document.getElementById("settings-trigger")}function Ic(e){let t=Rc();t&&t.setAttribute("aria-expanded",String(e))}function fp(){let e=document.querySelector(".auth-user-trigger, .auth-login-trigger");if(e instanceof HTMLElement&&e.getClientRects().length>0){e.focus({preventScroll:!0});return}let t=document.getElementById("app-topbar-menu");if(t instanceof HTMLElement&&t.getClientRects().length>0){t.focus({preventScroll:!0});return}Rc()?.focus({preventScroll:!0})}function bp(){Zs||(Zs=!0,Wt={...Bs},document.body.classList.add("settings-open"),Na.removeAttribute("inert"),Na.setAttribute("aria-hidden","false"),Ic(!0),Li(Xs),ea(),window.requestAnimationFrame(()=>{let e=ba.querySelector(".settings-option.is-active")||ba.querySelector(".settings-option");e&&e.focus({preventScroll:!0})}))}function xi({restoreFocus:e=!0}={}){Zs&&(Zs=!1,Ra(),Wt={...Bs},ea(),document.body.classList.remove("settings-open"),e&&fp(),Na.setAttribute("aria-hidden","true"),Na.setAttribute("inert",""),Ic(!1))}function Pc(){Na=document.getElementById("settings-sidebar"),Ht=document.getElementById("settings-panel"),ba=document.getElementById("settings-options"),_c=document.getElementById("settings-close"),!(!Na||!Ht||!ba)&&(sr(),wi(Zn(),{persist:!1}),rp(),cn(),sp(),ea(),document.addEventListener("click",e=>{e.target.closest?.("#settings-trigger")&&(Zs?xi():bp())}),_c?.addEventListener("click",()=>xi()),ba.addEventListener("click",e=>{let t=e.target.closest("[data-settings-panel]");t&&Li(t.dataset.settingsPanel)}),Ht.addEventListener("click",gp),Ht.addEventListener("input",xc),Ht.addEventListener("change",xc),Ht.addEventListener("blur",lp,!0),Ht.addEventListener("pointerover",dp),Ht.addEventListener("pointerout",up),Ht.addEventListener("focusin",pp),Ht.addEventListener("focusout",mp),Ht.addEventListener("keydown",e=>{e.key==="Enter"&&e.target.classList.contains("font-size-number-input")&&(e.preventDefault(),e.target.blur())}),document.addEventListener("keydown",e=>{e.key==="Escape"&&Zs&&xi()}),window.addEventListener("storage",e=>{if(e.key===Ai){Ns=Lc(),sr();return}e.key===er&&(Bs=Tc(),Zs||(Wt={...Bs},ea()))}))}var Mi={};ys(Mi,{render:()=>$p,securityAuditRows:()=>Oc});var dn=[{hours:2,label:"2 \u5C0F\u6642"},{hours:24,label:"24 \u5C0F\u6642"},{hours:168,label:"7 \u5929"}];function vp(e,t){return`<label class="demo-toggle-row" for="demo-feature-${e}">
    <span class="demo-toggle-copy">
      <strong>${r(Qn[e]||e)}</strong>
      <small>${t?"\u8A2A\u5BA2\u53EF\u4F7F\u7528\u6B64\u529F\u80FD\u7684\u552F\u8B80\uFF0F\u516C\u958B\u90E8\u5206":"\u76EE\u524D\u672A\u958B\u653E\u7D66\u8A2A\u5BA2"}</small>
    </span>
    <span class="demo-switch">
      <input type="checkbox" id="demo-feature-${e}" data-demo-feature="${e}" aria-label="${r(Qn[e]||e)}" ${t?"checked":""} />
      <span aria-hidden="true"></span>
    </span>
  </label>`}function hp(e){return e?.length?`<div class="demo-audit-list">${e.map(t=>`<div class="demo-audit-row">
        <span>${r(t.created_at||"\u2014")}</span>
        <strong>${r(t.action||"\u2014")}</strong>
        <small>${r(t.actor_email||"\u2014")}</small>
      </div>`).join("")}</div>`:'<div class="demo-empty">\u5C1A\u7121\u5207\u63DB\u7D00\u9304\u3002</div>'}function Oc(e){return e?.length?`<div class="security-audit-list">${e.map(t=>`<div class="security-audit-row">
        <span>${r(t.created_at||"\u2014")}</span>
        <strong>${r(`${t.event_type||"\u2014"} \xB7 ${t.outcome||"\u2014"}`)}</strong>
        <span>${r(`${t.method||""} ${t.path||""}`.trim()||"\u2014")}</span>
        <small>${r([t.actor||t.source||"\u2014",t.client_ip_hash?`IP ${t.client_ip_hash}`:""].filter(Boolean).join(" \xB7 "))}</small>
      </div>`).join("")}</div>`:'<div class="demo-empty">\u5C1A\u7121\u5B89\u5168\u7A3D\u6838\u4E8B\u4EF6\u3002</div>'}async function $p(e){if(!Ds()){e.innerHTML=Wn();return}e.innerHTML=`<section class="page admin-page">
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
  </section>`;let t=e.querySelector("#demo-admin-panel"),s=e.querySelector("#demo-admin-badge"),a=null,n={events:[]},i=0,o=2,c=!1,l=0,u=!1,v=e.querySelector("#site-release-panel"),h=null,b=0,p=!1,m=!1,y=(O,z="")=>{let oe=String(O||"").match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);return oe?`${oe[1]}-${oe[2]}-${oe[3]} ${oe[4]}:${oe[5]}`:z?_e(z):String(O||"\u2014")},_=O=>(O?.deployment||{}).status==="running"?{label:"\u767C\u5E03\u4E2D",tone:"badge-warn",detail:"\u6B63\u5728\u91CD\u5EFA\u524D\u7AEF\u4E26\u4E0A\u50B3\u5230\u5C55\u793A\u7AD9\uFF0C\u5B8C\u6210\u5F8C\u6703\u81EA\u52D5\u91CD\u65B0\u6AA2\u67E5\u3002"}:O?.status==="current"?{label:"\u5DF2\u662F\u6700\u65B0",tone:"badge-ok",detail:"\u5C55\u793A\u7AD9\u8207\u672C\u6A5F\u524D\u7AEF\u4F7F\u7528\u76F8\u540C\u4F86\u6E90\uFF0C\u7248\u672C\u4E00\u81F4\u3002"}:O?.update_available?{label:"\u6709\u65B0\u7248\u672C",tone:"badge-warn",detail:"\u672C\u6A5F\u5DF2\u6709\u8F03\u65B0\u7684\u524D\u7AEF\u7248\u672C\uFF0C\u767C\u5E03\u5F8C\u5C55\u793A\u7AD9\u6703\u540C\u6B65\u66F4\u65B0\u3002"}:O?.status==="unreachable"?{label:"\u7121\u6CD5\u6AA2\u67E5",tone:"badge-danger",detail:O?.remote?.error||"\u7121\u6CD5\u9023\u7DDA\u5C55\u793A\u7AD9\u3002"}:O?.status==="unconfigured"?{label:"\u672A\u8A2D\u5B9A",tone:"badge-neutral",detail:"\u8ACB\u5728 .env \u8A2D\u5B9A JUDGMENT_SITE_URL \u5F8C\u91CD\u65B0\u555F\u52D5\u5F8C\u7AEF\u3002"}:{label:"\u6AA2\u67E5\u4E2D",tone:"badge-neutral",detail:"\u6B63\u5728\u8B80\u53D6\u5C55\u793A\u7AD9\u7248\u672C\u2026"},L=()=>{if(!v||m)return;if(!h){v.innerHTML='<div class="processing-loading"><span class="spinner"></span><span>\u8B80\u53D6\u7248\u672C\u8CC7\u8A0A\u2026</span></div>';return}let O=h,z=O.project||{},oe=O.local||{},le=oe.build||{},B=O.remote||{},be=O.deployment||{},ue=_(O),Ee=String(z.git_commit||"").slice(0,8),Ie=z.git_dirty===!0,Ne=`v${z.version||"\u2014"}${Ee?` \xB7 ${Ee}${Ie?"+":""}`:""}`,Ue=z.started_at?_e(z.started_at):"\u2014",ke=String(le.asset_version||"\u2014"),k=String(B.asset_version||"\u2014"),A=le.built_at?_e(le.built_at):y(le.asset_version),E=B.built_at?_e(B.built_at):y(B.asset_version),K=le.present?oe.build_stale?"\u4F86\u6E90\u5DF2\u8B8A\u66F4\uFF0C\u767C\u5E03\u6642\u6703\u81EA\u52D5\u91CD\u5EFA":"\u5DF2\u4F9D\u76EE\u524D\u4F86\u6E90\u5EFA\u7F6E":"\u5C1A\u672A\u5EFA\u7F6E",pe=B.reachable?B.checked_at?`\u6AA2\u67E5\u65BC ${_e(B.checked_at)}`:"\u5DF2\u9023\u7DDA":B.error?"\u7121\u6CD5\u9023\u7DDA":"\u5C1A\u7121\u7248\u672C\u8CC7\u6599",re=!!O.update_available,R=be.status==="running",F=!!(O.deploy_enabled&&re&&!R),G=O.deploy_enabled?R?"\u767C\u5E03\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u3002":re?"\u6703\u5148\u5F9E src/judgment/web/static \u91CD\u5EFA\uFF0C\u518D\u90E8\u7F72\u5230\u5C55\u793A\u7AD9\u3002":"\u76EE\u524D\u6C92\u6709\u53EF\u767C\u5E03\u7684\u65B0\u7248\u672C\u3002":"\u90E8\u7F72\u529F\u80FD\u672A\u555F\u7528\uFF1A\u8ACB\u8A2D\u5B9A JUDGMENT_SITE_DEPLOY_ENABLED=1\u3002",se=be.status==="error"?`<div class="notice notice-danger" role="alert">
            <span class="notice-icon" aria-hidden="true">${g("alert",12)}</span>
            <div class="notice-body"><strong>\u7DB2\u7AD9\u767C\u5E03\u5931\u6557</strong><p>${r(be.message||"\u8ACB\u67E5\u770B\u90E8\u7F72\u8F38\u51FA\u3002")}</p></div>
          </div>
          <details class="site-release-log">
            <summary>\u90E8\u7F72\u8F38\u51FA</summary>
            <pre>${r(be.output||"\u2014")}</pre>
          </details>`:be.status==="success"?`<div class="notice notice-ok" role="status">
              <span class="notice-icon" aria-hidden="true">${g("check",12)}</span>
              <div class="notice-body"><strong>\u7DB2\u7AD9\u5DF2\u66F4\u65B0</strong><p>${be.deploy_url?`<a href="${r(be.deploy_url)}" target="_blank" rel="noopener noreferrer">${r(be.deploy_url)}</a>`:"\u5C55\u793A\u7AD9\u5DF2\u53D6\u5F97\u6700\u65B0\u524D\u7AEF\u3002"}</p></div>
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
                <span class="badge ${ue.tone}">${r(ue.label)}</span>
                <button class="btn btn-secondary btn-sm" type="button" id="site-release-check">
                  ${g("refresh",14)}<span>\u91CD\u65B0\u6AA2\u67E5</span>
                </button>
                ${O.site_url?`<a class="btn btn-ghost btn-sm" href="${r(O.site_url)}" target="_blank" rel="noopener noreferrer">${g("external",12)}<span>\u958B\u555F\u5C55\u793A\u7AD9</span></a>`:""}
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
                <strong class="mono">${r(Ne)}</strong>
                <small>FastAPI \xB7 \u5F8C\u7AEF</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(Ue)}</strong>
                <small>\u555F\u52D5</small>
              </td>
              <td class="site-release-empty" data-label="\u66F4\u65B0\u9078\u9805"></td>
            </tr>
            <tr>
              <th scope="row">\u672C\u6A5F\u524D\u7AEF</th>
              <td data-label="\u7248\u672C">
                <strong class="mono">${r(ke)}</strong>
                <small>${r(K)}</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(A)}</strong>
                <small>\u672C\u6A5F\u5EFA\u7F6E</small>
              </td>
              <td class="site-release-empty" data-label="\u66F4\u65B0\u9078\u9805"></td>
            </tr>
            <tr>
              <th scope="row">Cloudflare \u524D\u7AEF</th>
              <td data-label="\u7248\u672C">
                <strong class="mono">${r(k)}</strong>
                <small>${B.reachable?"Cloudflare Pages":"\u7121\u6CD5\u53D6\u5F97\u7248\u672C"}</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(E)}</strong>
                <small>${r(pe)}</small>
              </td>
              <td class="site-release-update-cell" data-label="\u66F4\u65B0\u9078\u9805">
                <div class="site-release-actions">
                  <button class="btn ${F?"btn-primary":"btn-secondary"} btn-sm" type="button" id="site-release-deploy" ${F?"":"disabled"} title="${r(G)}">
                    ${g("upload",14)}<span>${R?"\u767C\u5E03\u4E2D\u2026":"\u767C\u5E03\u66F4\u65B0"}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="site-release-footer">
          <p class="site-release-status">${r(ue.detail)}</p>
          ${se}
          <p class="site-release-hint">${r(G)}</p>
        </div>
      </div>
    </div>`,v.querySelector("#site-release-check")?.addEventListener("click",()=>w({force:!0})),v.querySelector("#site-release-deploy")?.addEventListener("click",async Y=>{let W=Y.currentTarget;if(window.confirm("\u78BA\u5B9A\u8981\u5C07\u76EE\u524D\u524D\u7AEF\u7248\u672C\u767C\u5E03\u5230 judgment.ragdemo.win \u55CE\uFF1F")){W.disabled=!0;try{h=await H.deploySiteVersion(),L(),M(),q("\u5DF2\u958B\u59CB\u767C\u5E03\u7DB2\u7AD9\u66F4\u65B0\u3002","ok",3600),window.dispatchEvent(new CustomEvent("judgment:site-version",{detail:h}))}catch(ve){q(ve.message||"\u7121\u6CD5\u958B\u59CB\u767C\u5E03\u7DB2\u7AD9\u66F4\u65B0\u3002","danger",6e3),W.disabled=!1}}})},M=()=>{b&&(window.clearInterval(b),b=0),(h?.remote?.checking||h?.status==="checking"||h?.deployment?.status==="running")&&(b=window.setInterval(()=>{w()},2e3))},w=async({force:O=!1}={})=>{if(!(p||m)){p=!0;try{h=O?await H.checkSiteVersion():await H.adminSiteVersion(),L(),M(),window.dispatchEvent(new CustomEvent("judgment:site-version",{detail:h}))}catch(z){m||(v.innerHTML=`<div class="report-card"><div class="report-head">
          <div class="report-title-group"><div class="report-kicker">PROJECT &amp; SITE RELEASE</div>
          <div class="report-title">\u7121\u6CD5\u8B80\u53D6\u7248\u672C\u8CC7\u8A0A</div>
          <div class="report-sub">${r(z.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}</div></div>
        </div></div>`)}finally{p=!1}}},D=O=>{t?.querySelectorAll("#demo-enabled, #demo-duration, #demo-feature-all, #demo-open, #demo-close, [data-demo-feature]").forEach(z=>{z.disabled=O})},Q=()=>{if(!a)return;let O=!!a.effective?.enabled;s.textContent=O?"DEMO \xB7 \u5DF2\u958B\u555F":"DEMO \xB7 \u5DF2\u95DC\u9589",s.classList.toggle("badge-ok",O),s.classList.toggle("badge-danger",!O)},N=()=>{e.querySelectorAll("[data-demo-remaining]").forEach(O=>{O.textContent=Jn(a?.effective?.expires_at)})},ne=()=>{if(!a)return;let O=a.stored||{},z=a.effective||{},oe=a.usage||{},le=O.features||{},B=!!z.enabled,be=!!a.hard_disabled;Q(),t.innerHTML=`<div class="report-card">
      <div class="report-head demo-report-head">
        <div class="report-title-group">
          <div class="report-kicker">DEMO MODE</div>
          <div class="report-title">
            \u5C55\u793A\u6A21\u5F0F
            <span class="demo-status-pill ${B?"is-on":"is-off"}">${B?"ON":"OFF"}</span>
          </div>
          <div class="report-sub">
            \u5BE6\u969B\u751F\u6548\uFF1A<strong>${B?"\u958B\u555F":"\u95DC\u9589"}</strong>
            ${z.reason?` \xB7 \u539F\u56E0\uFF1A${r(z.reason)}`:""}
          </div>
        </div>
        <div class="demo-controls" id="demo-controls" role="group" aria-label="\u5C55\u793A\u6A21\u5F0F\u63A7\u5236">
          <label class="field" for="demo-duration">
            <span class="field-label">\u958B\u653E\u6642\u9593</span>
            <select class="select" id="demo-duration">
              ${dn.map(Ee=>`<option value="${Ee.hours}" ${Ee.hours===o?"selected":""}>${Ee.label}</option>`).join("")}
            </select>
          </label>
          <div class="demo-controls-actions">
            <button class="btn btn-primary" type="button" id="demo-open">
              ${g("play",15)}<span>\u958B\u555F\u5C55\u793A</span>
            </button>
            <button class="btn btn-secondary" type="button" id="demo-close">
              ${g("x",15)}<span>\u7ACB\u5373\u95DC\u9589\u5C55\u793A</span>
            </button>
          </div>
        </div>
      </div>
      <div class="report-section">
        ${be?`<div class="notice notice-danger" role="alert">
                <span class="notice-icon" aria-hidden="true">${g("alert",12)}</span>
                <div class="notice-body"><strong>\u74B0\u5883\u8B8A\u6578\u5F37\u5236\u95DC\u9589</strong>
                <p>JUDGMENT_DEMO_HARD_DISABLE=1\uFF0CDB \u958B\u95DC\u76EE\u524D\u7121\u6548\u3002</p></div>
              </div>`:""}
        <div class="demo-admin-stats">
          <div><span>\u5269\u9918\u6642\u9593</span><strong data-demo-remaining>${r(Jn(z.expires_at))}</strong></div>
          <div><span>\u4ECA\u65E5\u63D0\u554F</span><strong>${d(oe.requests||0)}</strong></div>
          <div><span>\u4ECA\u65E5 tokens</span><strong>${d(oe.tokens||0)}</strong></div>
          <div><span>\u8A2D\u5B9A\u7248\u672C</span><strong>${d(O.version||0)}</strong></div>
        </div>

        <div class="demo-master-row">
          <div>
            <strong>\u7E3D\u958B\u95DC\uFF08\u7ACB\u5373\u751F\u6548\uFF09</strong>
            <small>\u95DC\u9589\u6642\u4FDD\u7559\u9996\u9801\u8207\u7BA1\u7406\u8005 Login\uFF1BRAG \u8207\u5176\u4ED6\u529F\u80FD API \u62D2\u7D55\u8A2A\u5BA2\u3002\u529F\u80FD\u65D7\u6A19\u4ECD\u53EF\u5148\u8A2D\u5B9A\uFF0C\u958B\u555F\u6642\u6CBF\u7528\u3002</small>
          </div>
          <span class="demo-switch demo-switch-lg">
            <input type="checkbox" id="demo-enabled" aria-label="\u5C55\u793A\u6A21\u5F0F\u7E3D\u958B\u95DC" ${O.enabled?"checked":""} />
            <span aria-hidden="true"></span>
          </span>
        </div>

        <div class="report-section-head">
          <span class="report-section-title">\u529F\u80FD\u65D7\u6A19</span>
          <button class="btn btn-ghost btn-sm" type="button" id="demo-feature-all">\u5168\u90E8\u52FE\u9078</button>
        </div>
        <div class="demo-feature-list">
          ${uc.map(Ee=>vp(Ee,!!le[Ee])).join("")}
        </div>

        <p class="demo-open-hint">
          \u9078\u9805\u8B8A\u66F4\u6703\u81EA\u52D5\u5132\u5B58\uFF1B\u5C55\u793A\u958B\u555F\u6642\u6703\u4F9D\u300C\u958B\u653E\u6642\u9593\u300D\u91CD\u65B0\u8A08\u7B97\u5230\u671F\u6642\u9593\u3002
          \u300C\u958B\u555F\u5C55\u793A\u300D\u6703\u4EE5\u76EE\u524D\u52FE\u9078\u7684\u529F\u80FD\u8207\u671F\u9650\u5C0D\u8A2A\u5BA2\u958B\u653E\uFF1B\u7E3D\u958B\u95DC\u958B\u555F\u4E0D\u4EE3\u8868\u5168\u90E8\u529F\u80FD\u958B\u555F\uFF0CRAG \u63D0\u554F\u5FC5\u9808\u53E6\u5916\u52FE\u9078 RAG\u3002
        </p>
        ${B&&!le.rag?`<div class="notice notice-warn" role="status">
                <span class="notice-icon" aria-hidden="true">${g("alert",12)}</span>
                <div class="notice-body">
                  <strong>\u5C55\u793A\u5DF2\u958B\u555F\uFF0C\u4F46 RAG \u672A\u52FE\u9078</strong>
                  <p>\u8A2A\u5BA2\u9996\u9801\u7684\u63D0\u554F\u6846\u6703\u4FDD\u6301\u9396\u5B9A\u3002\u52FE\u9078 RAG \u5F8C\u8A2D\u5B9A\u6703\u81EA\u52D5\u5132\u5B58\uFF1B\u5C55\u793A\u958B\u555F\u6642\uFF0C\u4E0B\u4E00\u500B\u8ACB\u6C42\u5373\u751F\u6548\u3002</p>
                </div>
              </div>`:""}

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">\u6700\u8FD1\u5207\u63DB\u7D00\u9304</span></div>
          ${hp(a.audit)}
        </div>

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">\u5B89\u5168\u7A3D\u6838\uFF08\u6700\u8FD1 20 \u7B46\uFF09</span></div>
          ${Oc(n.events)}
        </div>
      </div>
    </div>`;let ue=[...t.querySelectorAll("[data-demo-feature]")];ue.forEach(Ee=>{Ee.addEventListener("change",S)}),t.querySelector("#demo-enabled")?.addEventListener("change",S),t.querySelector("#demo-feature-all")?.addEventListener("click",()=>{ue.forEach(Ee=>{Ee.checked=!0}),S()}),t.querySelector("#demo-duration")?.addEventListener("change",Ee=>{o=Number(Ee.currentTarget.value||2),S()}),t.querySelector("#demo-open")?.addEventListener("click",()=>{P({enabled:!0,label:"\u5C55\u793A\u6A21\u5F0F\u5DF2\u958B\u555F\u3002"})}),t.querySelector("#demo-close")?.addEventListener("click",async()=>{ee(),s.textContent="DEMO \xB7 \u95DC\u9589\u4E2D\u2026",s.classList.remove("badge-ok","badge-danger"),D(!0);try{a=await H.closeDemo(),q("\u5C55\u793A\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002","ok",3200),ne()}catch(Ee){q(Ee.message||"\u7121\u6CD5\u95DC\u9589\u5C55\u793A\u6A21\u5F0F\u3002","danger",6e3),D(!1),Q()}}),i&&window.clearInterval(i),i=window.setInterval(N,1e3)},ce=()=>Object.fromEntries([...t.querySelectorAll("[data-demo-feature]")].map(O=>[O.dataset.demoFeature,O.checked])),ee=()=>{l&&(window.clearTimeout(l),l=0)},P=async({enabled:O,label:z=""}={})=>{if(u)return;ee(),u=!0,D(!0),s.textContent="DEMO \xB7 \u5132\u5B58\u4E2D\u2026",s.classList.remove("badge-ok","badge-danger");let oe=Number(t.querySelector("#demo-duration")?.value||2),le=ce();if(O&&!Object.values(le).some(Boolean)){q("\u8ACB\u81F3\u5C11\u958B\u555F\u4E00\u500B\u529F\u80FD\uFF0C\u624D\u80FD\u958B\u555F\u5C55\u793A\u3002","warn",5200),u=!1,ne();return}try{a=await H.updateDemo({enabled:O,duration_hours:O?oe:null,features:le,version:a?.stored?.version}),ne(),z&&q(z,"ok",3200)}catch(B){B.status===409?(q("\u8A2D\u5B9A\u5DF2\u88AB\u5176\u4ED6\u7BA1\u7406\u8005\u66F4\u65B0\uFF0C\u5DF2\u91CD\u65B0\u8F09\u5165\u6700\u65B0\u72C0\u614B\u3002","warn",6e3),c=!1,await J()):(q(z?B.message||"\u7121\u6CD5\u66F4\u65B0\u5C55\u793A\u8A2D\u5B9A\u3002":`\u81EA\u52D5\u5132\u5B58\u5931\u6557\uFF1A${B.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}`,"danger",6e3),D(!1),Q())}finally{u=!1}},S=()=>{u||(ee(),l=window.setTimeout(()=>{l=0;let O=t.querySelector("#demo-enabled");P({enabled:!!O?.checked})},350))},C=O=>{let z=Date.parse(O||"");if(!Number.isFinite(z))return dn[0].hours;let oe=Math.max(0,(z-Date.now())/36e5);return dn.find(le=>le.hours>=oe)?.hours??dn[dn.length-1].hours},J=async()=>{try{let[O,z]=await Promise.all([H.adminDemo(),H.adminSecurityAudit(20).catch(()=>({events:[]}))]);a=O,n=z||{events:[]},c||(o=C(a.effective?.expires_at),c=!0),ne()}catch(O){t.innerHTML=`<div class="report-card"><div class="report-head">
        <div class="report-title-group"><div class="report-kicker">ADMIN SETTINGS</div>
        <div class="report-title">\u7121\u6CD5\u8B80\u53D6\u5C55\u793A\u8A2D\u5B9A</div>
        <div class="report-sub">${r(O.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}</div></div>
      </div></div>`}};return w(),await J(),()=>{m=!0,b&&window.clearInterval(b),b=0,i&&window.clearInterval(i),i=0,ee()}}var Oi={};ys(Oi,{render:()=>jp});function yp(e){let t=e&&typeof e=="object"?e:{},s=t.judgment_total,a=t.financial_total,n=Number(s),i=Number(a),o=s!=null&&Number.isFinite(n)&&n>=0,c=a!=null&&Number.isFinite(i)&&i>=0;return{total:o?n:null,financial:c?i:null,ratio:o&&c&&n>0?i/n*100:null}}function Cs(e,{loading:t=!1}={}){let s=yp(e),a=t?"\u8B80\u53D6\u4E2D\u2026":d(s.total),n=t?"\u8B80\u53D6\u4E2D\u2026":d(s.financial),i=t?"\u8B80\u53D6\u4E2D\u2026":s.ratio===null?"\u2014":`${s.ratio.toFixed(1)}%`;return`<div class="processing-summary-card">
    <span class="processing-summary-label">\u5224\u6C7A\u7E3D\u4EF6\u6578</span>
    <span class="processing-summary-value mono" data-judgment-stat="total">${a}</span>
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
  </div>`}var Ti=11,wp=15e3,Dc="judgment.home.summary.v1",rr=new Set,_p=[{route:"rag",icon:"message",kicker:"RAG",title:"RAG \u63D0\u554F",summary:"\u7528\u81EA\u7136\u8A9E\u8A00\u627E\u5230\u76F8\u4F3C\u5224\u6C7A\u8207\u73FE\u884C\u6CD5\u898F\uFF0C\u56DE\u7B54\u9644\u4E0A\u53EF\u56DE\u6EAF\u7684\u5F15\u7528\u3002",metric:"Citations first",tone:"feature",wide:!0,metricKey:"rag"},{route:"data",icon:"database",kicker:"EXPLORE",title:"\u8CC7\u6599\u5EAB\u67E5\u8A62",summary:"\u8DE8 PostgreSQL\u3001Parquet\u3001Qdrant \u8207 IndexedDB \u6AA2\u8996\u539F\u59CB\u8CC7\u6599\u3002",metric:"4 \u7A2E\u8CC7\u6599\u4F86\u6E90",tone:"blue",metricKey:"data"},{route:"quality",icon:"shield",kicker:"QUALITY",title:"\u8CC7\u6599\u54C1\u8CEA",summary:"\u7528 DuckDB \u6AA2\u67E5\u539F\u59CB\u5224\u6C7A\u7684\u91CD\u8907\u3001\u7F3A\u6F0F\u8207\u5F15\u7528\u4E00\u81F4\u6027\u3002",metric:"DuckDB native",tone:"green",metricKey:"quality"},{route:"performance",icon:"activity",kicker:"OBSERVE",title:"\u6548\u80FD\u5831\u8868",summary:"\u5F9E\u55AE\u6B21 RAG \u5230\u7D22\u5F15\u5EFA\u7F6E\uFF0C\u8FFD\u8E64\u6BCF\u500B\u968E\u6BB5\u7684\u8017\u6642\u8207\u74F6\u9838\u3002",metric:"Flow \xB7 Waterfall",tone:"amber",metricKey:"performance"},{route:"processing",icon:"sliders",kicker:"PIPELINE",title:"\u8CC7\u6599\u8655\u7406",summary:"\u4E0B\u8F09\u3001\u532F\u5165\u3001\u5099\u4EFD\u8207\u7D22\u5F15\uFF0C\u96C6\u4E2D\u7BA1\u7406\u8CC7\u6599\u751F\u547D\u9031\u671F\u3002",metric:"End-to-end",tone:"violet",metricKey:"processing"},{route:"status",icon:"server",kicker:"STATUS",title:"\u7CFB\u7D71\u72C0\u614B",summary:"\u6AA2\u8996\u670D\u52D9\u5065\u5EB7\u3001\u8F09\u5165 Pipeline\u3001\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207 API \u76EE\u9304\u3002",metric:"10 \u670D\u52D9\u5143\u4EF6",tone:"slate",metricKey:"status"},{route:"tests",icon:"check",kicker:"VERIFY",title:"\u7CFB\u7D71\u6E2C\u8A66",summary:"\u8A2D\u5B9A API Base\uFF0C\u6E2C\u8A66 LLM \u6A21\u578B\u8207 Reranker \u670D\u52D9\u3002",metric:"LLM \xB7 Reranker",tone:"rose",metricKey:"tests"}];function Ia(e,t=1){let s=Number(e);return Number.isFinite(s)?`${s.toFixed(t)}%`:"\u2014"}function ji(e){let t=e?.year_min,s=e?.year_max;return!t&&!s?"\u2014":t&&s&&t!==s?`${t}\u2013${s}`:String(t||s)}function Fc(e){let t=Number(e?.year_span);return Number.isFinite(t)&&t>0?`${t} \u5E74`:"\u2014"}function kp(e){let t=e.route==="rag"&&!Ys("rag"),s=Ks();return`<a class="home-tile tone-${r(e.tone)}${e.wide?" is-wide":""}${t?" is-locked":""}" href="#/${e.route}"${t?' aria-disabled="true"':""}>
    <span class="home-tile-watermark" aria-hidden="true">${g(e.icon,148)}</span>
    <span class="home-tile-head">
      <span class="home-tile-icon">${g(e.icon,22)}</span>
      <span class="home-tile-kicker">${r(e.kicker)}</span>
    </span>
    <span class="home-tile-copy">
      <strong>${r(e.title)}</strong>
      <span>${r(e.summary)}</span>
    </span>
    <span class="home-tile-foot">
      <span class="home-tile-metric" data-home-tile-metric="${r(e.metricKey)}">${r(e.metric)}</span>
      <span class="home-tile-cta">${t?`${g("shield",13)} ${s?"RAG \u672A\u958B\u555F":"\u5C55\u793A\u672A\u958B\u653E"}`:`\u63A2\u7D22 ${g("arrowRight",13)}`}</span>
    </span>
  </a>`}function Ni(e,{loading:t=!1}={}){let s=e?.laws||{},a=n=>t?"\u8B80\u53D6\u4E2D\u2026":d(n);return`<div class="processing-summary-card">
    <span class="processing-summary-label">\u6CD5\u898F</span>
    <span class="processing-summary-value mono" data-home-law-stat="law">${a(s.law_count)}</span>
    <span class="processing-summary-hint">\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB current \u7248\u672C</span>
  </div>
  <div class="processing-summary-card">
    <span class="processing-summary-label">\u547D\u4EE4</span>
    <span class="processing-summary-value mono" data-home-law-stat="order">${a(s.order_count)}</span>
    <span class="processing-summary-hint">\u73FE\u884C\u547D\u4EE4\u8207\u7D30\u5247</span>
  </div>
  <div class="processing-summary-card is-ratio">
    <span class="processing-summary-label">\u6CD5\u898F\uFF0F\u547D\u4EE4\u689D\u6587</span>
    <span class="processing-summary-value mono" data-home-law-stat="articles">${a(s.article_count)}</span>
    <span class="processing-summary-hint">${t?"\u689D\u6587\u7D22\u5F15\u4F86\u6E90":`\u6CD5\u898F ${d(s.law_article_count)} \xB7 \u547D\u4EE4 ${d(s.order_article_count)}`}</span>
  </div>`}function Sp(e,{loading:t=!1}={}){if(t)return`<div class="home-live-rows is-loading">
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
    </div>`;let s=e?.laws||{},a=e?.judgments||{},n=e?.rag?.judgment_index||{};return`<div class="home-live-rows">
    <div class="home-live-row">
      <span class="home-live-label">\u6CD5\u898F\uFF0F\u547D\u4EE4</span>
      <span class="home-live-value mono">${d(s.law_count)} <i>/</i> ${d(s.order_count)}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u91D1\u878D\u5224\u6C7A</span>
      <span class="home-live-value mono" data-home-live="judgments">${d(a.financial_total)}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u88C1\u5224\u5E74\u4EFD</span>
      <span class="home-live-value mono">${r(ji(a))} <i>\xB7</i> ${r(Fc(a))}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15</span>
      <span class="home-live-value mono">${d(n.indexed)} <i>\xB7</i> ${r(Ia(n.coverage_pct))}</span>
    </div>
  </div>`}function or(e,{loading:t=!1,error:s="",generatedAt:a=""}={}){return s?`<div class="home-live-error" role="status">
      <span class="home-live-error-icon">${g("alert",18)}</span>
      <div>
        <strong>\u5373\u6642\u6458\u8981\u66AB\u6642\u7121\u6CD5\u53D6\u5F97</strong>
        <p>${r(s)}</p>
        <button class="btn btn-secondary btn-sm" type="button" id="home-retry">
          ${g("refresh",13)}<span>\u91CD\u65B0\u8F09\u5165</span>
        </button>
      </div>
    </div>`:`${Sp(e,{loading:t})}
    <div class="home-live-foot">
      <span class="home-live-source">${g("link",12)}\u53F8\u6CD5\u9662 OpenData \xB7 \u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB</span>
      <span class="home-live-time">${t||!a?"\u540C\u6B65\u4E2D\u2026":`\u66F4\u65B0 ${_e(a)}`}</span>
    </div>`}function Ci(e,{loading:t=!1}={}){if(t)return`<span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>
      <span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>
      <span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>`;let s=e?.judgments||{},a=e?.raw||{},n=e?.rag?.judgment_index||{};return`<span class="home-fact">
      <span class="home-fact-label">\u539F\u59CB\u5224\u6C7A\u5099\u4EFD</span>
      <strong>${d(a.raw_total)}</strong>
      <small>${d(a.archive_count)} \u500B archive \xB7 \u53F8\u6CD5\u9662 OpenData</small>
    </span>
    <span class="home-fact">
      <span class="home-fact-label">\u91D1\u878D\u5224\u6C7A\u5E74\u4EFD</span>
      <strong>${r(ji(s))}</strong>
      <small>${r(Fc(s))} \xB7 ${d(s.financial_total)} \u7B46 current</small>
    </span>
    <span class="home-fact">
      <span class="home-fact-label">\u5411\u91CF\u7D22\u5F15\u8986\u84CB</span>
      <strong>${r(Ia(n.coverage_pct))}</strong>
      <small>${d(n.indexed)} / ${d(n.total)} \u7B46 \xB7 ${r(n.model||"\u2014")}</small>
    </span>`}function ir(e,t){let s=t?.laws||{},a=t?.judgments||{},n=t?.raw||{},i=t?.sources||{};if(e==="opendata"){let c=i.opendata||{};return`<article class="home-source-card">
      <div class="home-source-head">
        <span class="home-source-icon">${g("cloud",20)}</span>
        <div>
          <strong>${r(c.label||"\u53F8\u6CD5\u9662\u8CC7\u6599\u958B\u653E\u5E73\u81FA")}</strong>
          <small>\u88C1\u5224\u66F8\u539F\u59CB\u8CC7\u6599</small>
        </div>
        <a class="home-source-link" href="${r(Xt(c.url,"https://opendata.judicial.gov.tw/"))}" target="_blank" rel="noopener noreferrer">${g("external",12)}\u4F86\u6E90</a>
      </div>
      <p class="home-source-copy">\u5224\u6C7A\u5168\u6587\u3001\u6848\u865F\u3001\u6CD5\u9662\u3001\u88C1\u5224\u65E5\u671F\u8207 PDF \u9023\u7D50\u7686\u4FDD\u7559\u539F\u59CB\u6B04\u4F4D\uFF1B\u532F\u5165\u524D\u5148\u5BEB\u5165\u4E0D\u53EF\u8B8A\u7684 raw Parquet \u5099\u4EFD\u3002</p>
      <dl class="home-source-facts">
        <div><dt>\u539F\u59CB\u5224\u6C7A</dt><dd>${d(n.raw_total)}</dd></div>
        <div><dt>Archive</dt><dd>${d(n.archive_count)}</dd></div>
        <div><dt>\u88C1\u5224\u5E74\u4EFD</dt><dd>${r(ji(a))}</dd></div>
        <div><dt>\u5206\u985E\u4EE3\u78BC</dt><dd>${r(c.category||"051")}</dd></div>
      </dl>
      <div class="home-source-flow"><span>RAR</span>${g("arrowRight",11)}<span>raw Parquet</span>${g("arrowRight",11)}<span>PostgreSQL</span></div>
    </article>`}let o=i.laws||{};return`<article class="home-source-card">
    <div class="home-source-head">
      <span class="home-source-icon">${g("layers",20)}</span>
      <div>
        <strong>${r(o.label||"\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB")}</strong>
        <small>\u6CD5\u898F\u3001\u547D\u4EE4\u8207\u689D\u6587\u7248\u672C</small>
      </div>
      <a class="home-source-link" href="${r(Xt(o.url,"https://law.moj.gov.tw/"))}" target="_blank" rel="noopener noreferrer">${g("external",12)}\u4F86\u6E90</a>
    </div>
    <p class="home-source-copy">\u4EE5\u5B98\u65B9 JSON \u7AEF\u9EDE\u4E0B\u8F09\u73FE\u884C\u6CD5\u898F\u8207\u547D\u4EE4\uFF0C\u4FDD\u7559\u7248\u672C\u3001\u689D\u6587\u8207\u8B8A\u66F4\u4E8B\u4EF6\uFF1B\u5224\u6C7A\u5F15\u7528\u53EF\u56DE\u5230\u5C0D\u61C9\u689D\u865F\u3002</p>
    <dl class="home-source-facts">
      <div><dt>\u6CD5\u898F</dt><dd>${d(s.law_count)}</dd></div>
      <div><dt>\u547D\u4EE4</dt><dd>${d(s.order_count)}</dd></div>
      <div><dt>\u689D\u6587</dt><dd>${d(s.article_count)}</dd></div>
      <div><dt>\u8CC7\u6599\u7248\u672C</dt><dd>${d(s.version_count)}</dd></div>
    </dl>
    <div class="home-source-flow"><span>ZIP</span>${g("arrowRight",11)}<span>Parquet</span>${g("arrowRight",11)}<span>PostgreSQL</span>${g("arrowRight",11)}<span>Qdrant</span></div>
  </article>`}function Ri(e,{loading:t=!1,error:s=""}={}){if(t)return'<div class="home-laws-loading skeleton skeleton-card"></div>';if(s)return`<div class="home-laws-error" role="status">${g("alert",16)}<span>${r(s)}</span></div>`;let a=e?.financial_laws||{},n=Array.isArray(a.laws)?a.laws:[],i=Number(a.count)||n.length,o=Math.ceil(i/Ti)||0,c=String(a.source_sha256||""),l=c?`${c.slice(0,12)}\u2026`:"\u2014",u=a.modified_at?_s(a.modified_at):"\u2014";return`<details class="home-laws" id="home-laws">
    <summary class="home-laws-summary">
      <span class="home-laws-count">${d(i)}</span>
      <span class="home-laws-title">
        <strong>\u91D1\u878D\u6CD5\u898F\u6E05\u55AE</strong>
        <small>${r(a.source_path||"documents/\u91D1\u878D\u6CD5\u898F.md")} \xB7 ${Ti} \u6B04 \xD7 ${o} \u5217</small>
      </span>
      <span class="home-laws-toggle">
        <span>\u5C55\u958B\u6E05\u55AE</span>${g("chevronDown",14)}
      </span>
    </summary>
    <div class="home-laws-body">
      <div class="home-laws-toolbar">
        <span>\u4F86\u6E90 ${r(a.source_path||"documents/\u91D1\u878D\u6CD5\u898F.md")} \xB7 SHA-256 <span class="mono">${r(l)}</span> \xB7 \u4FEE\u6539 ${r(u)}</span>
        <button class="btn btn-secondary btn-sm" type="button" id="home-laws-download">
          ${g("download",13)}<span>\u4E0B\u8F09\u6E05\u55AE</span>
        </button>
      </div>
      ${n.length?`<div class="home-laws-grid" style="--home-law-columns:${Ti}" role="list">
              ${n.map((v,h)=>`<span class="home-law" role="listitem" title="${r(v)}">
                    <span class="home-law-index">${String(h+1).padStart(2,"0")}</span>
                    <span class="home-law-name">${r(v)}</span>
                  </span>`).join("")}
            </div>`:'<p class="home-laws-empty">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u6CD5\u898F\u540D\u7A31\u3002</p>'}
    </div>
  </details>`}function Ii(e,{loading:t=!1,error:s=""}={}){if(t)return`<div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>
      <div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>
      <div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>`;if(s)return`<div class="home-rag-error">${g("alert",16)}<span>${r(s)}</span></div>`;let a=e?.rag||{},n=a.judgment_index||{},i=a.legal_index||{},o=a.models||{},c=Number(n.coverage_pct),l=Number.isFinite(c)?Math.max(0,Math.min(100,c)):0;return`<article class="home-rag-card">
      <span class="home-rag-kicker">JUDGMENT RETRIEVAL</span>
      <strong class="home-rag-value mono">${d(n.indexed)}<small> / ${d(n.total)}</small></strong>
      <span class="home-rag-label">\u5DF2\u7D22\u5F15 / \u91D1\u878D\u5224\u6C7A</span>
      <span class="home-rag-progress" role="img" aria-label="\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u8986\u84CB ${r(Ia(n.coverage_pct))}"><span style="width:${l.toFixed(1)}%"></span></span>
      <span class="home-rag-meta">${r(Ia(n.coverage_pct))} \xB7 ${r(n.model||"\u2014")} \xB7 ${r(n.alias||"\u2014")} \u2192 ${r(n.collection||"\u2014")}</span>
      <a class="home-rag-link" href="#/rag">\u958B\u59CB\u63D0\u554F ${g("arrowRight",12)}</a>
    </article>
    <article class="home-rag-card">
      <span class="home-rag-kicker">LEGAL GROUNDING</span>
      <strong class="home-rag-value mono">${d(i.points_count)}<small> \u689D\u6587</small></strong>
      <span class="home-rag-label">\u6CD5\u898F\uFF0F\u547D\u4EE4\u5411\u91CF\u7D22\u5F15</span>
      <span class="home-rag-progress" role="img" aria-label="\u6CD5\u898F\u547D\u4EE4\u7D22\u5F15 ${d(i.points_count)} \u689D\u6587"><span style="width:${Number(i.points_count)>0?"100":"0"}%"></span></span>
      <span class="home-rag-meta">${d(i.current_article_count??i.article_count)} \u73FE\u884C\u689D\u6587 \xB7 ${r(i.model||"\u2014")} \xB7 ${r(i.collection||"\u2014")}${i.version_id?` \xB7 v${i.version_id}`:""}</span>
      <a class="home-rag-link" href="#/data">\u67E5\u770B\u8CC7\u6599 ${g("arrowRight",12)}</a>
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
      <a class="home-rag-link" href="#/performance">\u67E5\u770B RAG Pipeline ${g("arrowRight",12)}</a>
    </article>`}function xp(){return`<ol class="home-rag-flow" aria-label="RAG \u57F7\u884C\u6D41\u7A0B">
    ${[["01","\u554F\u984C","1\u2013500 \u5B57","message"],["02","Embedding","bge-m3","brain"],["03","\u6AA2\u7D22","\u5224\u6C7A + \u6CD5\u898F\uFF0F\u547D\u4EE4","database"],["04","Rerank","cross-encoder","sliders"],["05","LLM","\u4F9D\u6AA2\u7D22\u5167\u5BB9\u56DE\u7B54","sparkles"],["06","\u5F15\u7528","[n] \u2192 \u539F\u59CB\u4F86\u6E90","link"]].map(([t,s,a,n])=>`<li class="home-rag-step">
          <span class="home-rag-step-icon">${g(n,17)}</span>
          <span class="home-rag-step-copy">
            <small>${t}</small>
            <strong>${r(s)}</strong>
            <span>${r(a)}</span>
          </span>
        </li>`).join("")}
  </ol>`}function Ap(){return`<div class="home-trace">
    <div class="home-trace-row">
      <span class="home-trace-label">\u5224\u6C7A\u5F15\u7528</span>
      <span class="home-trace-path">
        <span class="home-trace-node">\u56DE\u7B54 [n]</span>${g("arrowRight",11)}
        <span class="home-trace-node">\u6848\u865F \xB7 \u6CD5\u9662 \xB7 \u65E5\u671F</span>${g("arrowRight",11)}
        <span class="home-trace-node">PDF / \u539F\u59CB Parquet \u5168\u6587</span>${g("arrowRight",11)}
        <a class="home-trace-node is-link" href="#/data">PostgreSQL</a>
      </span>
    </div>
    <div class="home-trace-row">
      <span class="home-trace-label">\u6CD5\u898F\u5F15\u7528</span>
      <span class="home-trace-path">
        <span class="home-trace-node">\u56DE\u7B54 [n]</span>${g("arrowRight",11)}
        <span class="home-trace-node">\u6CD5\u898F\uFF0F\u547D\u4EE4 \xB7 \u689D\u865F</span>${g("arrowRight",11)}
        <a class="home-trace-node is-link" href="#/data">\u689D\u6587\u7248\u672C\u8207\u4F86\u6E90</a>${g("arrowRight",11)}
        <a class="home-trace-node is-link" href="https://law.moj.gov.tw/" target="_blank" rel="noopener noreferrer">\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB ${g("external",10)}</a>
      </span>
    </div>
    <p class="home-trace-note">RAG \u53EA\u6839\u64DA\u5BE6\u969B\u6AA2\u7D22\u5230\u7684\u6CD5\u898F\uFF0F\u547D\u4EE4\u8207\u5224\u6C7A\u7247\u6BB5\u751F\u6210\u56DE\u7B54\uFF1B\u6C92\u6709\u6709\u6548\u4F86\u6E90\u6642\u986F\u793A\u6AA2\u7D22\u7D50\u679C\uFF0C\u4E0D\u4EE5\u63A8\u6E2C\u88DC\u9F4A\u3002</p>
  </div>`}function Ei(e){return e==="failed"?"\u5931\u6557":e==="skipped"?"\u7565\u904E":e==="running"?"\u57F7\u884C\u4E2D":e==="pending"?"\u7B49\u5F85":"\u5B8C\u6210"}function qp(e,t,s,a,n,i){let o=String(e.status||"success"),c=o==="skipped"||o==="pending",l=Math.max(0,Number(e.duration_ms)||0),u=c?"\u2014":Me(l),v=o==="failed"?"var(--danger)":e.color||"#64748b",h=[`is-${o}`,o==="failed"?"is-error":"",c?"is-missing":"",i&&e.key===i?"is-slowest":""].filter(Boolean).join(" "),b=String(e.key||`stage-${t}`),p=[["\u72C0\u614B",Ei(o),!0],["\u958B\u59CB",e.started_at?_e(e.started_at):"\u2014",!0],["\u7D50\u675F",e.finished_at?_e(e.finished_at):"\u2014",!0],["\u8017\u6642",u,!0],["\u5360\u6574\u9AD4",Ia(n),!0],["\u8AAA\u660E",e.message||e.caption||"",!1]].map(([y,_,L])=>L||_?`<span class="rag-wf-detail"><span>${r(y)}</span><strong>${r(String(_||"\u2014"))}</strong></span>`:"").join(""),m=c?"":`<span class="rag-wf-bar is-sequential" style="left:${s.toFixed(3)}%;width:${a.toFixed(4)}%;top:0;height:12px;--bar-color:${r(v)}" aria-hidden="true"></span>`;return`<details class="rag-wf-stage home-wf-stage ${h}${rr.has(b)?" is-open":""}" data-home-wf-stage="${r(b)}"${rr.has(b)?" open":""} style="--stage-color:${r(e.color||"#64748b")}">
    <summary class="rag-wf-stage-summary">
      <span class="rag-wf-stage-head">
        <span class="rag-wf-stage-label">
          <i aria-hidden="true"></i>
          <span><strong><span class="home-wf-step">${String(t+1).padStart(2,"0")}</span> ${r(e.label||e.key||"\u968E\u6BB5")}${i&&e.key===i?' <span class="home-wf-slow">\u6700\u6162</span>':""}</strong>${e.caption?`<small>${r(e.caption)}</small>`:""}</span>
        </span>
        <span class="rag-wf-stage-meta">${r(u)} \xB7 ${r(Ei(o))} <span class="rag-wf-chevron">${g("chevronRight",12)}</span></span>
      </span>
      <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(`${e.label||e.key}\uFF1A${Ei(o)}\uFF0C\u8017\u6642 ${u}\uFF0C\u5360\u6574\u9AD4 ${Ia(n)}`)}">${m}</span>
    </summary>
    <div class="rag-wf-details">${p}</div>
  </details>`}function Pi(e,{loading:t=!1,error:s="",clientMs:a=null}={}){if(t)return`<div class="report-card home-wf-loading" aria-live="polite">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${g("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
        <span class="home-wf-loading-label">\u91CF\u6E2C\u4E2D\u2026</span>
      </div>
      <div class="home-wf-loading-body">
        <span class="skeleton skeleton-line"></span>
        <span class="skeleton skeleton-line"></span>
        <span class="skeleton skeleton-line"></span>
      </div>
    </div>`;if(s)return`<div class="report-card home-wf-error" role="status">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${g("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      </div>
      <div class="home-wf-error-body">${g("alert",16)}<span>${r(s)}</span></div>
    </div>`;let n=e?.pipeline,i=Array.isArray(n?.stages)?n.stages:[];if(!n||!i.length)return`<div class="report-card home-wf-error">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${g("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      </div>
      <div class="home-wf-error-body">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u968E\u6BB5\u8A08\u6642\u3002</div>
    </div>`;let o=Math.max(0,Number(n.total_ms)||i.reduce((M,w)=>M+(Number(w.duration_ms)||0),0)),c=Math.max(0,Number(a)||0),l=Math.max(0,c-o),u=Math.max(o,i.reduce((M,w)=>M+(Number(w.duration_ms)||0),0),1),v=i.reduce((M,w)=>(Number(w.duration_ms)||0)>(Number(M?.duration_ms)||0)?w:M,i[0]),h=1.25,b=i.map(M=>String(M.status||"success")==="skipped"?0:Math.max((Number(M.duration_ms)||0)/u*100,h)),p=b.reduce((M,w)=>M+w,0),m=p>100?100/p:1,y=0,_=i.map((M,w)=>{let D=["skipped","pending"].includes(String(M.status||"success")),Q=D?0:b[w]*m,N=y;D||(y+=Q);let ne=u>0?(Number(M.duration_ms)||0)/u*100:0;return qp(M,w,N,Q,ne,v?.key)}).join(""),L=i.filter(M=>M.status==="failed").length;return`<section class="report-card status-wf-card home-wf-card" data-home-pipeline>
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${g("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      <span class="home-wf-links">
        <a class="home-wf-link" href="#/status">\u5B8C\u6574\u670D\u52D9 Pipeline ${g("arrowRight",11)}</a>
        <a class="home-wf-link" href="#/performance">RAG Flow ${g("arrowRight",11)}</a>
      </span>
    </div>
    <div class="index-runtime-metrics home-wf-metrics">
      <span class="index-runtime-metric" title="\u5F8C\u7AEF /api/home \u5F9E\u7B2C\u4E00\u500B\u67E5\u8A62\u5230\u56DE\u61C9\u7D44\u88DD\u5B8C\u6210\u7684\u968E\u6BB5\u7E3D\u8017\u6642\u3002"><span>\u968E\u6BB5\u7E3D\u8017\u6642</span><strong>${r(Me(o))}</strong></span>
      <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u5F9E\u9001\u51FA\u8ACB\u6C42\u5230\u6536\u5230\u56DE\u61C9\u7684\u5BE6\u969B\u5F80\u8FD4\u6642\u9593\u3002"><span>HTTP \u5F80\u8FD4</span><strong>${r(c?Me(c):"\u2014")}</strong></span>
      <span class="index-runtime-metric" title="HTTP \u5F80\u8FD4\u6263\u6389\u5F8C\u7AEF\u968E\u6BB5\u7E3D\u8017\u6642\u5F8C\u7684\u50B3\u8F38\u8207\u6392\u968A\u6642\u9593\u3002"><span>\u50B3\u8F38\uFF0F\u6392\u968A</span><strong>${r(c?Me(l):"\u2014")}</strong></span>
      <span class="index-runtime-metric" title="\u672C\u6B21\u8F09\u5165\u8017\u6642\u6700\u9577\u7684\u968E\u6BB5\uFF0C\u4E5F\u5C31\u662F\u76EE\u524D\u6700\u660E\u986F\u7684\u74F6\u9838\u3002"><span>\u6700\u6162\u968E\u6BB5</span><strong>${r(`${v?.label||"\u2014"} \xB7 ${Me(v?.duration_ms||0)}`)}</strong></span>
      <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u968E\u6BB5\u6578 / \u7E3D\u968E\u6BB5\u6578\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${d(i.length-L)} / ${d(i.length)}${L?` \xB7 \u5931\u6557 ${d(L)}`:""}</strong></span>
      <span class="index-runtime-metric" title="\u672C\u6B21\u6458\u8981\u7684\u7522\u751F\u6642\u9593\u3002"><span>\u66F4\u65B0\u6642\u9593</span><strong>${r(n.finished_at?_e(n.finished_at):"\u2014")}</strong></span>
    </div>
    <div class="status-wf-chart">
      <div class="rag-wf-axis"><span>0 ms</span><span>${r(Me(o))}</span></div>
      <div class="rag-wf-stages">${_}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u5BE6\u969B\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0Cbar \u9577\u5EA6\u70BA\u8A72\u968E\u6BB5\u8017\u6642\u5360\u6BD4\uFF1B\u6A19\u793A\u300C\u6700\u6162\u300D\u7684\u968E\u6BB5\u5373\u672C\u6B21\u8F09\u5165\u74F6\u9838\u3002\u9EDE\u64CA\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u8017\u6642\u3001\u5360\u6BD4\u8207\u8AAA\u660E\u3002</p>
    </div>
  </section>`}function Lp(e){return`<div class="home-source-error">${g("alert",16)}<span>${r(e)}</span></div>`}function Mp(){let e=!Ys("rag"),t=Ks(),s=t?"RAG \u63D0\u554F\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A\uFF1B\u7BA1\u7406\u8005\u53EF\u5728\u5C55\u793A\u8A2D\u5B9A\u52FE\u9078 RAG\u3002":"\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E\uFF1B\u7BA1\u7406\u8005\u8ACB\u7531\u53F3\u4E0A\u89D2 Login\u3002",a=_p.map(kp).join("");return`<section class="page home-page${e?" is-rag-locked":""}" id="home-page">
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
              ${g(e?"shield":"sparkles",16)}<span>${e?t?"RAG \u672A\u958B\u555F":"\u76EE\u524D\u672A\u958B\u653E":"\u958B\u59CB\u6AA2\u7D22"}</span>
            </button>
          </div>
          <div class="home-ask-help" id="home-ask-help">
            ${e?`<span class="home-ask-lock-note">${g("shield",13)} ${r(s)}</span>`:`<span><kbd>Enter</kbd> \u9001\u51FA</span>
            <span><kbd>Shift</kbd> + <kbd>Enter</kbd> \u63DB\u884C</span>
            <span>\u9001\u51FA\u5F8C\u5728 RAG \u63D0\u554F\u4E2D\u958B\u555F</span>`}
          </div>
        </form>
        <div class="home-hero-meta">
          <span>${g("shield",13)}\u5F15\u7528\u53EF\u8FFD\u6EAF</span>
          <span>${g("database",13)}\u6CD5\u898F\uFF0B\u547D\u4EE4\uFF0B\u5224\u6C7A</span>
          <span>${g("activity",13)}Pipeline waterfall</span>
        </div>
      </div>
      <aside class="home-live-card" id="home-live-card" aria-label="\u5373\u6642\u8CC7\u6599\u6458\u8981">
        <div class="home-live-head">
          <span class="home-live-kicker">LIVE DATASET</span>
          <button class="home-live-refresh" type="button" id="home-refresh" aria-label="\u91CD\u65B0\u6574\u7406\u9996\u9801\u5373\u6642\u8CC7\u6599">
            ${g("refresh",14)}
          </button>
        </div>
        <div id="home-live-body" aria-live="polite">${or(null,{loading:!0})}</div>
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
          ${Cs(null,{loading:!0})}
        </div>
        <div class="home-metric-group" id="home-law-metrics">
          ${Ni(null,{loading:!0})}
        </div>
      </div>
      <div class="home-metric-strip" id="home-metric-strip">
        ${Ci(null,{loading:!0})}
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
      ${xp()}
      <div class="home-rag-values" id="home-rag-values">
        ${Ii(null,{loading:!0})}
      </div>
      ${Ap()}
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
        ${ir("opendata",null)}
        ${ir("laws",null)}
      </div>
      <div id="home-laws-slot">
        ${Ri(null,{loading:!0})}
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
        ${Pi(null,{loading:!0})}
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
      <div class="home-tile-grid">${a}</div>
    </section>

    <section class="home-trust" aria-label="\u7CFB\u7D71\u539F\u5247">
      <div class="home-trust-item">
        <span class="home-trust-icon">${g("shield",18)}</span>
        <strong>\u4F86\u6E90\u512A\u5148</strong>
        <p>\u56DE\u7B54\u53EA\u6839\u64DA\u6AA2\u7D22\u5230\u7684\u6CD5\u898F\u3001\u547D\u4EE4\u8207\u5224\u6C7A\u7247\u6BB5\u751F\u6210\uFF0C\u5F15\u7528\u7DE8\u865F\u53EF\u56DE\u5230\u539F\u59CB\u8CC7\u6599\u3002</p>
      </div>
      <div class="home-trust-item">
        <span class="home-trust-icon">${g("server",18)}</span>
        <strong>\u672C\u6A5F\u6A21\u578B</strong>
        <p>\u900F\u904E llama-server \u4F7F\u7528\u672C\u6A5F\u6216\u5340\u7DB2\u6A21\u578B\uFF0C\u6A21\u578B\u8207\u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u90FD\u53EF\u8ABF\u6574\u3002</p>
      </div>
      <div class="home-trust-item">
        <span class="home-trust-icon">${g("layers",18)}</span>
        <strong>\u7248\u672C\u53EF\u8FFD\u6EAF</strong>
        <p>\u6CD5\u898F\u3001\u5224\u6C7A\u8207\u5411\u91CF\u7D22\u5F15\u4FDD\u7559\u7248\u672C\u8207\u66F4\u65B0\u7D00\u9304\uFF0C\u8CC7\u6599\u8B8A\u66F4\u4E0D\u6703\u9ED8\u9ED8\u6D88\u5931\u3002</p>
      </div>
    </section>
  </section>`}function Tp(e,t){let s=t?.laws||{},a=t?.judgments||{},n=t?.raw||{},i=t?.rag?.judgment_index||{},o={rag:`${d(i.indexed)} \u7B46\u7D22\u5F15`,data:`${d(s.law_count)} \u6CD5\u898F \xB7 ${d(s.order_count)} \u547D\u4EE4`,quality:`${d(n.raw_total)} \u539F\u59CB\u5224\u6C7A`,processing:`${d(n.archive_count)} archive`,performance:"Flow \xB7 Waterfall",status:"10 \u670D\u52D9\u5143\u4EF6",tests:"LLM \xB7 Reranker"};e.querySelectorAll("[data-home-tile-metric]").forEach(c=>{let l=c.dataset.homeTileMetric;l&&o[l]&&(c.textContent=o[l])})}function Bc(e,t,{clientMs:s=null}={}){let a=t?.data||{},n=t?.generated_at||"",i=e.querySelector("#home-live-body");i&&(i.innerHTML=or(a,{generatedAt:n}));let o=e.querySelector("#home-judgment-stats"),c=a.judgments||{};o&&(o.innerHTML=Cs({judgment_total:c.raw_total,financial_total:c.financial_total,financial_ratio:c.financial_ratio}));let l=e.querySelector("#home-law-metrics");l&&(l.innerHTML=Ni(a));let u=e.querySelector("#home-metric-strip");u&&(u.innerHTML=Ci(a));let v=e.querySelector("#home-rag-values");v&&(v.innerHTML=Ii(a));let h=e.querySelector("#home-source-grid");h&&(h.innerHTML=`${ir("opendata",a)}${ir("laws",a)}`);let b=e.querySelector("#home-laws-slot");if(b){let y=!!b.querySelector("#home-laws")?.open;b.innerHTML=Ri(a);let _=b.querySelector("#home-laws");_&&y&&(_.open=!0)}let p=e.querySelector("#home-waterfall-slot");p&&(p.innerHTML=Pi({...a,pipeline:t?.pipeline},{clientMs:s})),Tp(e,a)}function Ep(e,t){let s=e.querySelector("#home-live-body");s&&(s.innerHTML=or(null,{error:t}));let a=e.querySelector("#home-judgment-stats");a&&(a.innerHTML=Cs(null));let n=e.querySelector("#home-law-metrics");n&&(n.innerHTML=Ni(null));let i=e.querySelector("#home-metric-strip");i&&(i.innerHTML=Ci(null));let o=e.querySelector("#home-rag-values");o&&(o.innerHTML=Ii(null,{error:t}));let c=e.querySelector("#home-source-grid");c&&(c.innerHTML=Lp(t));let l=e.querySelector("#home-laws-slot");l&&(l.innerHTML=Ri(null,{error:t}));let u=e.querySelector("#home-waterfall-slot");u&&(u.innerHTML=Pi(null,{error:t}))}async function jp(e,t){let s=!Ys("rag"),n=Ks()?"RAG \u63D0\u554F\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A\uFF1B\u7BA1\u7406\u8005\u53EF\u5728\u5C55\u793A\u8A2D\u5B9A\u52FE\u9078 RAG\u3002":"\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E\uFF0CRAG \u63D0\u554F\u5DF2\u9396\u5B9A\u3002",i=!1,o=!1,c=!1,l=null,u=null,v=null,h=null,b=0;e.innerHTML=Mp();let p=e.querySelector("#home-ask-form"),m=e.querySelector("#home-question"),y=e.querySelector("#home-refresh"),_=()=>{if(s){q(n,"warn",4800);return}let N=String(m?.value||"").trim().slice(0,500);if(!N){m?.focus();return}try{window.sessionStorage.setItem("judgment.pending_question",N)}catch{}window.__judgmentPendingQuestion=N,t&&typeof t.navigate=="function"?t.navigate("rag"):window.location.hash="#/rag"},L=()=>{m&&(m.style.height="auto",m.style.height=`${Math.min(m.scrollHeight,140)}px`)},M=N=>{y&&(y.disabled=N,y.classList.toggle("is-loading",N),y.setAttribute("aria-busy",N?"true":"false"))},w=async({quiet:N=!1}={})=>{if(i)return;if(o){c=!0;return}if(o=!0,b=Date.now(),M(!0),!N){let ce=e.querySelector("#home-live-body");ce&&(ce.innerHTML=or(null,{loading:!0}))}let ne=performance.now();try{let ce=await H.homeSummary();if(i||!e.isConnected)return;u=ce?.data||null,v=ce?.data?.financial_laws||null,Ts(Dc,ce),Bc(e,ce,{clientMs:Math.round(performance.now()-ne)})}catch(ce){if(i||!e.isConnected)return;Ep(e,ce.message||"\u7121\u6CD5\u53D6\u5F97\u9996\u9801\u5373\u6642\u8CC7\u6599\u3002")}finally{o=!1,M(!1),c&&!i&&(c=!1,w({quiet:!0}))}};m?.addEventListener("input",L),p?.addEventListener("submit",N=>{N.preventDefault(),_()}),m?.addEventListener("keydown",N=>{N.key==="Enter"&&!N.shiftKey&&!N.isComposing&&(N.preventDefault(),_())});let D=()=>{if(i||h)return;let N=Math.max(0,wp-(Date.now()-b));if(N===0){w({quiet:!0});return}h=window.setTimeout(()=>{h=null,i||w({quiet:!0})},N)};s&&e.addEventListener("click",N=>{N.target.closest?.('a[href="#/rag"]')&&(N.preventDefault(),q(n,"warn",4800))}),e.addEventListener("click",N=>{if(N.target.closest("#home-refresh")||N.target.closest("#home-retry")){h&&(window.clearTimeout(h),h=null),w();return}if(N.target.closest("#home-laws-download")){let ne=v?.content||`${(v?.laws||[]).join(`
`)}
`;ne.trim()&&Vt("\u91D1\u878D\u6CD5\u898F.md",ne)}}),e.addEventListener("toggle",N=>{let ne=N.target.closest?.("[data-home-wf-stage]");if(!ne||!e.contains(ne))return;let ce=ne.dataset.homeWfStage||"";ce&&(ne.open?rr.add(ce):rr.delete(ce))},!0),L(),s||m?.focus({preventScroll:!0});let Q=Os(Dc,300*1e3);if(Q?(u=Q?.data||null,v=Q?.data?.financial_laws||null,Bc(e,Q,{clientMs:0}),w({quiet:!0})):await w(),!i&&Ys("rag"))try{l=Bt("processing",(N,ne)=>{i||ne?.initial||D()},{onError:()=>{}})}catch{l=null}return()=>{i=!0,h&&(window.clearTimeout(h),h=null),typeof l=="function"&&l(),l=null}}var po={};ys(po,{render:()=>Ng});var Hc="judgment-console";var jt="query_history",ks="settings",Ss="audit_events";var mt={history:[],settings:new Map,audit:[],nextId:1},cr=null,_t=!("indexedDB"in window);function is(e){return new Promise((t,s)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>s(e.error)})}function es(e){return new Promise((t,s)=>{e.oncomplete=()=>t(),e.onerror=()=>s(e.error),e.onabort=()=>s(e.error||new Error("transaction aborted"))})}function os(){return cr||(cr=new Promise((e,t)=>{if(!("indexedDB"in window)){_t=!0,t(new Error("IndexedDB is unavailable"));return}let s;try{s=window.indexedDB.open(Hc,2)}catch(a){_t=!0,t(a);return}s.onupgradeneeded=()=>{let a=s.result;if(!a.objectStoreNames.contains(jt)){let n=a.createObjectStore(jt,{keyPath:"id",autoIncrement:!0});n.createIndex("created_at","created_at"),n.createIndex("kind","kind")}if(a.objectStoreNames.contains(ks)||a.createObjectStore(ks,{keyPath:"key"}),!a.objectStoreNames.contains(Ss)){let n=a.createObjectStore(Ss,{keyPath:"key"});n.createIndex("created_at","created_at"),n.createIndex("dataset","dataset"),n.createIndex("jid","jid"),n.createIndex("issue_month","issue_month")}},s.onsuccess=()=>{let a=s.result;a.onversionchange=()=>a.close(),e(a)},s.onerror=()=>{_t=!0,t(s.error||new Error("Unable to open IndexedDB"))},s.onblocked=()=>{_t=!0,t(new Error("IndexedDB upgrade blocked by another tab"))}}),cr)}function zc(){return"indexedDB"in window}function Uc(){return _t}function un(){return _t?"memory":"indexeddb"}function Np(e){let t=e.created_at||new Date().toISOString();return{kind:e.kind||"query",title:String(e.title||""),detail:String(e.detail||""),payload:e.payload||{},turns:Array.isArray(e.turns)?e.turns:[],pinned:!!e.pinned,project_id:String(e.project_id||""),created_at:t,updated_at:e.updated_at||t}}async function Cp(){try{let t=(await os()).transaction(jt,"readwrite"),s=t.objectStore(jt),a=await is(s.count());if(a>120){let n=a-120,i=s.index("created_at").openCursor();await new Promise((o,c)=>{i.onsuccess=()=>{let l=i.result;if(!l||n<=0){o();return}l.delete(),n-=1,l.continue()},i.onerror=()=>c(i.error)})}await es(t)}catch{_t=!0}}async function pn(e){let t=Np(e);try{let a=(await os()).transaction(jt,"readwrite"),n=a.objectStore(jt),i=await is(n.add(t));return await es(a),await Cp(),i}catch{_t=!0;let a=mt.nextId++;return mt.history.push({id:a,...t}),mt.history.length>120&&mt.history.shift(),a}}async function ta(e,t={}){let s=Number(e);if(!Number.isFinite(s))return null;try{let n=(await os()).transaction(jt,"readwrite"),i=n.objectStore(jt),o=await is(i.get(s));if(!o)return await es(n),null;let c={...o,...t,id:s};return await is(i.put(c)),await es(n),c}catch{_t=!0;let n=mt.history.findIndex(i=>Number(i.id)===s);return n===-1?null:(mt.history[n]={...mt.history[n],...t,id:s},mt.history[n])}}async function Gc(e){let t=Number(e);if(!Number.isFinite(t))return!1;try{let a=(await os()).transaction(jt,"readwrite");return a.objectStore(jt).delete(t),await es(a),!0}catch{_t=!0;let a=mt.history.findIndex(n=>Number(n.id)===t);return a===-1?!1:(mt.history.splice(a,1),!0)}}async function lr({keyword:e="",limit:t=50}={}){let s=e.trim().toLowerCase();try{let n=(await os()).transaction(jt,"readonly"),i=n.objectStore(jt),o=await is(i.getAll());return await es(n),o.filter(c=>s?`${c.kind} ${c.title} ${c.detail}`.toLowerCase().includes(s):!0).sort((c,l)=>String(l.updated_at||l.created_at).localeCompare(String(c.updated_at||c.created_at))).slice(0,t)}catch{return _t=!0,mt.history.filter(n=>s?`${n.kind} ${n.title} ${n.detail}`.toLowerCase().includes(s):!0).slice().sort((n,i)=>String(i.updated_at||i.created_at).localeCompare(String(n.updated_at||n.created_at))).slice(0,t)}}async function Qc(){try{let t=(await os()).transaction(jt,"readwrite");t.objectStore(jt).clear(),await es(t)}catch{_t=!0}mt.history=[]}function Rp(e){let t=Number(e.id??e.event_id??0)||0,s=String(e.dataset||e.kind||"judgment"),a=String(e.key||`${s}:${t||`${Date.now()}:${Math.random().toString(36).slice(2)}`}`),n=String(e.jid||""),i=String(e.issue_month||""),o=String(e.change_type||""),c=String(e.detected_at||e.created_at||new Date().toISOString());return{key:a,event_id:t,dataset:s,jid:n,issue_month:i,change_type:o,title:String(e.title||n||i||"\u7248\u672C\u8B8A\u66F4"),detail:String(e.detail||[o,i,n].filter(Boolean).join(" \xB7 ")),created_at:c,payload:e}}async function Ip(){try{let t=(await os()).transaction(Ss,"readwrite"),s=t.objectStore(Ss),a=await is(s.count());if(a>2e3){let n=a-2e3,i=s.index("created_at").openCursor();await new Promise((o,c)=>{i.onsuccess=()=>{let l=i.result;if(!l||n<=0){o();return}l.delete(),n-=1,l.continue()},i.onerror=()=>c(i.error)})}await es(t)}catch{_t=!0}}async function Jc(e){let t=(Array.isArray(e)?e:[]).filter(s=>s&&typeof s=="object").map(Rp);if(!t.length)return 0;try{let a=(await os()).transaction(Ss,"readwrite"),n=a.objectStore(Ss);for(let i of t)await is(n.put(i));return await es(a),await Ip(),t.length}catch{_t=!0;let a=new Map(mt.audit.map(n=>[n.key,n]));for(let n of t)a.set(n.key,n);return mt.audit=Array.from(a.values()).sort((n,i)=>String(i.created_at).localeCompare(String(n.created_at))).slice(0,2e3),t.length}}async function Vc({keyword:e="",limit:t=200}={}){let s=e.trim().toLowerCase(),a=n=>s?`${n.dataset} ${n.jid} ${n.issue_month} ${n.change_type} ${n.detail}`.toLowerCase().includes(s):!0;try{let i=(await os()).transaction(Ss,"readonly"),o=i.objectStore(Ss),c=await is(o.getAll());return await es(i),c.filter(a).sort((l,u)=>String(u.created_at).localeCompare(String(l.created_at))).slice(0,t)}catch{return _t=!0,mt.audit.filter(a).slice().sort((i,o)=>String(o.created_at).localeCompare(String(i.created_at))).slice(0,t)}}async function Wc(){let e={name:Hc,version:2,supported:"indexedDB"in window,mode:un(),degraded:_t,stores:[jt,ks,Ss],caps:{history:120,audit:2e3},usage_bytes:null,quota_bytes:null};if(typeof navigator<"u"&&navigator.storage?.estimate)try{let t=await navigator.storage.estimate();e.usage_bytes=Number.isFinite(t.usage)?t.usage:null,e.quota_bytes=Number.isFinite(t.quota)?t.quota:null}catch{}try{let s=(await os()).transaction([jt,ks,Ss],"readonly"),a=es(s),[n,i,o]=await Promise.all([is(s.objectStore(jt).count()),is(s.objectStore(ks).count()),is(s.objectStore(Ss).count()),a]);return{...e,available:!0,counts:{query_history:n,settings:i,audit_events:o},total:n+i+o}}catch{return _t=!0,{...e,available:!1,degraded:!0,mode:"memory",counts:{query_history:mt.history.length,settings:mt.settings.size,audit_events:mt.audit.length},total:mt.history.length+mt.settings.size+mt.audit.length}}}async function mn(e,t){let s={key:String(e),value:t,updated_at:new Date().toISOString()};try{let n=(await os()).transaction(ks,"readwrite");return n.objectStore(ks).put(s),await es(n),s}catch{return _t=!0,mt.settings.set(s.key,s),s}}async function sa(e,t=null){try{let a=(await os()).transaction(ks,"readonly"),n=a.objectStore(ks),i=await is(n.get(String(e)));return await es(a),i?i.value:t}catch{_t=!0;let a=mt.settings.get(String(e));return a?a.value:t}}async function Kc({keyword:e=""}={}){let t=e.trim().toLowerCase();try{let a=(await os()).transaction(ks,"readonly"),n=a.objectStore(ks),i=await is(n.getAll());return await es(a),i.filter(o=>t?`${o.key} ${JSON.stringify(o.value)}`.toLowerCase().includes(t):!0).sort((o,c)=>String(o.key).localeCompare(String(c.key)))}catch{return _t=!0,Array.from(mt.settings.values()).filter(a=>t?`${a.key} ${JSON.stringify(a.value)}`.toLowerCase().includes(t):!0)}}function Yc(e){if(typeof e=="string")return e;try{return JSON.stringify(e)}catch{return String(e)}}var to={};ys(to,{buildFlowWaterfallStages:()=>Dl,render:()=>Zm,renderRagPipelineWaterfall:()=>Da,renderTestFlowPanel:()=>Ba,renderWaterfallStages:()=>kr});var Pp={running:["\u57F7\u884C\u4E2D","badge-info"],stopping:["\u505C\u6B62\u4E2D","badge-warn"],success:["\u5B8C\u6210","badge-ok"],interrupted:["\u5DF2\u4E2D\u6B62","badge-warn"],failed:["\u5931\u6557","badge-danger"],pending:["\u7B49\u5F85","badge-neutral"],skipped:["\u7565\u904E","badge-neutral"]},Op=new Set(["running","stopping"]);function pr(e){let[t,s]=Pp[e]||[e||"\u672A\u77E5","badge-neutral"];return`<span class="badge ${s}">${r(t)}</span>`}function dr(e){return String(e).padStart(2,"0")}function Pa(e=new Date){let t=e instanceof Date?e:new Date(e);return`RAG Benchmark ${t.getFullYear()}-${dr(t.getMonth()+1)}-${dr(t.getDate())} ${dr(t.getHours())}:${dr(t.getMinutes())}`}function ur(e){return Op.has(e)}function Fs(e,t="\u2014"){if(e==null||e==="")return t;let s=Number(e);return Number.isFinite(s)?s.toFixed(3):t}function va(e){if(e==null)return"\u2014";let t=Number(e);return Number.isFinite(t)?`${(t*100).toFixed(1)}%`:"\u2014"}function aa(e,t,s=""){return`<div class="bench-metric">
    <span class="summary-label">${r(e)}</span>
    <strong>${r(String(t))}</strong>
    ${s?`<small>${r(s)}</small>`:""}
  </div>`}function Xc(e={}){let t=e.score_components||e,s=e.gate||{},a=String(s.status||""),n=a==="pass"?"Gate \u901A\u904E":a==="fail"?"Gate \u5931\u6557":a==="no_data"?"Gate \u7121\u8CC7\u6599":"";return`${n?`<span class="badge ${a==="pass"?"badge-ok":a==="fail"?"badge-danger":"badge-neutral"}">${r(n)}</span>`:""}<div class="bench-metrics">
    ${aa("Law Recall",va(t.law_recall))}
    ${aa("Article Recall",va(t.article_recall))}
    ${aa("Citation Valid",va(t.citation_valid_rate))}
    ${aa("Judge",Fs(t.judge_overall))}
    ${aa("Human",Fs(t.human_overall))}
    ${aa("p50",Me(e.duration_p50_ms))}
    ${aa("p95",Me(e.duration_p95_ms))}
    ${aa("Success",`${d(e.success||0)} / ${d(e.total||0)}`)}
  </div>`}function Zc(e={}){let t=Object.entries(e.stages||{}).filter(([s])=>s.startsWith("rag.")).slice(0,8);return t.length?`<div class="bench-stage-grid">${t.map(([s,a])=>`<div class="bench-stage">
      <span>${r(s.replace(/^rag\./,""))}</span>
      <strong>${Me(a.p50_ms)}</strong>
      <small>p95 ${Me(a.p95_ms)}</small>
    </div>`).join("")}</div>`:""}function el(e){let t=e.summary||{},s=t.score_components||{};return`<span>Law ${va(s.law_recall)}</span>
    <span>Article ${va(s.article_recall)}</span>
    <span>Judge ${Fs(s.judge_overall)}</span>
    <span>p95 ${Me(t.duration_p95_ms)}</span>`}function tl(e){let t=e.summary||{},s=t.score_components||{};return JSON.stringify([s.law_recall,s.article_recall,s.judge_overall,t.duration_p95_ms])}function sl(e,t){let s=e.config||{};return`<button class="bench-run ${t?"is-active":""}" type="button" data-bench-action="open-run" data-run-id="${r(e.run_id)}">
    <span class="bench-run-head">
      <strong data-bench-slot="run-label">${r(e.label||"RAG Benchmark")}</strong>
      <span data-bench-slot="run-status" data-status="${r(e.status||"")}">${pr(e.status)}</span>
      <span class="mono">${r(e.run_id.slice(0,10))}</span>
    </span>
    <span class="bench-run-meta">
      <span>${r(_e(e.started_at))}</span>
      <span data-bench-slot="run-completed">${d(e.completed_cases||0)} / ${d(e.total_cases||0)} \u984C</span>
      <span>${r(s.llm_model||"\u2014")}</span>
      <span>v${e.suite_version||1}</span>
    </span>
    <span class="bench-run-scores" data-bench-slot="run-scores" data-signature="${r(tl(e))}">${el(e)}</span>
  </button>`}function Bi(e,t=[]){let s=e.metrics||{},a=e.judge||{},n=e.human_review||{},i=s.scores||{},o=e.stage_ms||{},c=Object.entries(o).filter(([u])=>u.startsWith("rag.")).map(([u,v])=>`<span class="chip">${r(u)} ${Me(v)}</span>`).join(""),l=(e.law_sources||[]).map(u=>`<span class="chip">${r(u.law_name||"\u6CD5\u898F")} ${d((u.articles||[]).length)} \u689D</span>`).join("");return`<summary>
      <span class="bench-case-question">${r(e.question)}</span>
      ${pr(e.status)}
      <span class="bench-case-time">${Me(e.duration_ms)}</span>
      <span class="bench-case-score">Det ${Fs(i.deterministic)} \xB7 Judge ${Fs(i.judge)} \xB7 Human ${Fs(i.human)}</span>
    </summary>
    <div class="bench-case-body">
      <div class="bench-case-meta">
        <span class="mono">fingerprint ${r((e.fingerprint||"").slice(0,20))}</span>
        <span>item #${e.item_id} \xB7 v${e.item_version}</span>
        <button class="btn btn-ghost btn-sm" type="button" data-bench-action="fingerprint-history" data-fingerprint="${r(e.fingerprint||"")}">${g("history",13)}<span>\u540C\u984C\u6B77\u53F2</span></button>
      </div>
      <div class="bench-case-stages">${c||'<span class="qb-muted">\u6C92\u6709 stage timing</span>'}</div>
      <div class="bench-case-metrics">
        <span>Law recall ${va(s.law_recall)}</span>
        <span>Article recall ${va(s.article_recall)}</span>
        <span>Citation ${s.citation_valid?"valid":"invalid"}</span>
        <span>Refusal ${s.refusal_correct===null?"\u2014":s.refusal_correct?"correct":"wrong"}</span>
      </div>
      <div class="chips">${l||'<span class="qb-muted">\u6C92\u6709\u6CD5\u898F\u4F86\u6E90</span>'}</div>
      <div class="bench-answer"><strong>\u56DE\u7B54</strong><p>${r(e.answer||"\u2014")}</p></div>
      <div class="bench-judge"><strong>LLM judge</strong><p>${r(a.rationale||a.reason||"\u2014")}</p><span>${[["correctness",a.correctness],["grounding",a.grounding],["citation",a.citation],["clarity",a.clarity],["overall",a.overall]].map(([u,v])=>`${u} ${v??"\u2014"}`).join(" \xB7 ")}</span></div>
      <form class="bench-human-form" data-bench-form="human" data-result-id="${e.id}">
        <div class="bench-human-grid">
          ${[["correctness","\u6B63\u78BA\u6027",n.scores?.correctness??4],["grounding","\u6709\u64DA\u6027",n.scores?.grounding??4],["citation","\u5F15\u7528",n.scores?.citation??4],["clarity","\u6E05\u695A",n.scores?.clarity??4],["overall","\u6574\u9AD4",n.overall??4]].map(([u,v,h])=>lc({name:`score_${u}`,label:v,value:h})).join("")}
        </div>
        <label class="field"><span class="field-label">\u4EBA\u5DE5\u6279\u6CE8</span><input class="input" name="comment" value="${r(n.comment||"")}" placeholder="\u56DE\u7B54\u54C1\u8CEA\u3001\u5F15\u7528\u6216\u4E8B\u5BE6\u932F\u8AA4" /></label>
        <button class="btn btn-secondary btn-sm" type="submit">${g("check",13)}<span>\u5132\u5B58\u4EBA\u5DE5\u8A55\u5206</span></button>
      </form>
      ${t.length?`<div class="bench-history"><strong>\u540C\u984C\u6B77\u53F2 \xB7 ${t.length} \u7B46</strong>${t.map(u=>`<div class="bench-history-row"><span>${r(_e(u.run?.started_at))}</span><span>${r(u.run?.config?.llm_model||"\u2014")}</span><span>Det ${Fs(u.metrics?.scores?.deterministic)}</span><span>Judge ${Fs(u.metrics?.scores?.judge)}</span><span>Human ${Fs(u.metrics?.scores?.human)}</span><span>${Me(u.duration_ms)}</span></div>`).join("")}</div>`:""}
    </div>`}function Di(e,t=[]){return JSON.stringify([e.status,e.duration_ms,e.answer,e.metrics,e.judge,e.human_review,e.stage_ms,e.law_sources,t.map(s=>[s.id,s.duration_ms,s.metrics?.scores?.human,s.finished_at])])}function al(e,t=[]){return`<details class="bench-case" data-result-id="${e.id}">
    ${Bi(e,t)}
  </details>`}function nl(e){return`${pr(e.status)}
    <span class="mono">${r(e.run_id)}</span>
    ${ur(e.status)?`<button class="btn btn-secondary btn-sm" type="button" data-bench-action="stop" data-run-id="${r(e.run_id)}">${g("x",13)}<span>\u505C\u6B62</span></button>`:""}`}function Dp(e,t){let s=e.cases||[];return`<section class="report-card bench-detail" data-run-id="${r(e.run_id)}">
    <div class="side-card-head">
      <span class="side-card-title">${g("activity",14)}${r(e.label||"RAG Benchmark")}</span>
      <div class="qb-actions" data-bench-detail-actions data-signature="${r((e.status||"")+":"+e.run_id)}">
        ${nl(e)}
      </div>
    </div>
    <div data-bench-detail="metrics">${Xc(e.summary||{})}</div>
    <div data-bench-detail="stages">${Zc(e.summary||{})}</div>
    <div class="bench-run-config">
      <span><strong>Suite</strong> v${e.suite_version} \xB7 ${d((e.suite_snapshot?.items||[]).length)} \u984C</span>
      <span><strong>Embedding</strong> ${r(e.config?.embedding_model||"\u2014")}</span>
      <span><strong>LLM</strong> ${r(e.config?.llm_model||"\u2014")}</span>
      <span><strong>Judge</strong> ${r(e.config?.judge_model||"\u2014")}</span>
      <span><strong>Index</strong> ${r(e.index_version?.physical_collection||"\u2014")}</span>
      <span><strong>Top K</strong> ${r(String(e.config?.top_k??"\u2014"))}</span>
      <span><strong>Law retrieval</strong> ${e.config?.enable_law_retrieval?"on":"off"}</span>
      <span><strong>Config hash</strong> <span class="mono">${r((e.config_hash||"").slice(0,16))}</span></span>
    </div>
    <div class="bench-cases" data-bench-cases>${s.length?s.map(a=>al(a,t[a.fingerprint]||[])).join(""):Fe({tone:"info",title:"\u5C1A\u7121\u984C\u76EE\u7D50\u679C",text:"Benchmark \u57F7\u884C\u5F8C\u6703\u5728\u9019\u88E1\u986F\u793A\u9010\u984C\u7D50\u679C\u3002"})}</div>
  </section>`}function rl(e){return`<button class="btn btn-primary" type="submit" ${e?"disabled":""}>${g("play",14)}<span>${e?"Benchmark \u57F7\u884C\u4E2D":"\u57F7\u884C Benchmark"}</span></button>
    ${e?`<button class="btn btn-secondary" type="button" data-bench-action="stop" data-run-id="${r(e.run_id)}">${g("x",14)}<span>\u505C\u6B62</span></button>`:""}`}function il(e,t=[]){let s=Math.max(0,Number(e.total_cases)||0),a=Math.max(0,Math.min(s,Number(e.completed_cases)||0)),n=Date.now(),i=Date.parse(e.started_at||""),o=Number.isFinite(i)?Math.max(0,n-i):0,c=(t||[]).filter(m=>["success","failed"].includes(m.status)).map(m=>Number(m.duration_ms)||0).filter(m=>m>0),l=null;if(c.length)l=c.reduce((m,y)=>m+y,0)/c.length;else if(a>0){let m=Date.parse(e.updated_at||""),y=Number.isFinite(m)?m:i;Number.isFinite(y)&&y>i?l=(y-i)/a:o>0&&(l=o/a)}let u=(t||[]).find(m=>m.status==="running")||null,v=0;if(a<s&&l&&l>0){let m=u?Date.parse(u.started_at||""):NaN,y=Date.parse(e.updated_at||""),_=Number.isFinite(m)?m:y;Number.isFinite(_)&&(v=Math.max(0,Math.min(.95,(n-_)/l)))}let h=Math.min(s,a+v),b=s>0?Math.max(0,Math.min(100,h/s*100)):0,p=l===null?null:Math.max(0,s-h)*l;return{total:s,completed:a,elapsedMs:o,averageMs:l,progress:b,etaMs:p,ratePerMin:l?6e4/l:null,running:u}}function ol(e){return e===null?"\u9810\u4F30\u5269\u9918\uFF1A\u8A08\u7B97\u4E2D\u2026":e<1e3?"\u9810\u4F30\u5269\u9918\uFF1A\u5373\u5C07\u5B8C\u6210":`\u9810\u4F30\u5269\u9918 ${Me(e)}`}function cl(e,t=[]){let s=il(e,t),a=e.status==="stopping";return`<div class="bench-progress" data-bench-live data-run-id="${r(e.run_id)}">
    <div class="bench-progress-head">
      <span class="bench-progress-state"><span class="spinner" aria-hidden="true"></span><span data-bench-slot="progress-state">${a?"\u6B63\u5728\u505C\u6B62":"\u57F7\u884C\u4E2D"}</span></span>
      <strong data-bench-slot="progress-count">${d(s.completed)} / ${d(s.total)} \u984C</strong>
      <span data-bench-slot="progress-percent">${s.progress.toFixed(1)}%</span>
      <span class="bench-progress-eta" data-bench-slot="progress-eta">${ol(s.etaMs)}</span>
      <span data-bench-slot="progress-rate">${s.ratePerMin===null?"\u901F\u5EA6\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u7D04 ${s.ratePerMin.toFixed(1)} \u984C\uFF0F\u5206`}</span>
    </div>
    <div class="processing-bar processing-bar-lg bench-progress-bar${s.completed===0?" is-waiting":""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.progress.toFixed(1)}" data-bench-slot="progress-bar">
      <span class="processing-bar-fill" data-bench-slot="progress-fill" style="width:${s.progress.toFixed(2)}%"></span>
    </div>
    <div class="bench-progress-foot">
      <span data-bench-slot="progress-elapsed">\u5DF2\u57F7\u884C ${Me(s.elapsedMs)}</span>
      <span data-bench-slot="progress-average">${s.averageMs===null?"\u5E73\u5747\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u5E73\u5747 ${Me(s.averageMs)}\uFF0F\u984C`}</span>
      <span>\u5373\u6642\u9810\u4F30 \xB7 \u6BCF\u5B8C\u6210\u4E00\u984C\u6821\u6B63</span>
    </div>
  </div>`}function Bp(e){let t=e.models?.models||{},s=e.suites||[],a=gn(e),n=e.selectedRun;return`<section class="report-card bench-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("brain",14)}RAG Benchmark</span>
      <span class="badge ${e.indexVersion?.physical_collection?"badge-ok":"badge-warn"}">${r(e.indexVersion?.physical_collection||"\u7D22\u5F15\u672A\u8A2D\u5B9A")}</span>
    </div>
    <form class="bench-form" data-bench-form="run">
      <div class="bench-form-grid">
        <label class="field"><span class="field-label">Benchmark \u984C\u5EAB</span><select class="select" name="suite_id">${s.map(i=>`<option value="${i.id}" ${e.selectedSuiteId===i.id?"selected":""}>${r(i.name)} \xB7 ${d(i.item_count)} \u984C</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Embedding</span><select class="select" name="embedding_model">${(t.embedding||[]).map(i=>`<option value="${r(i)}" ${i===e.config.embedding_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">LLM</span><select class="select" name="llm_model">${(t.llm||[]).map(i=>`<option value="${r(i)}" ${i===e.config.llm_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Judge model</span><select class="select" name="judge_model"><option value="">\u4E0D\u57F7\u884C LLM judge</option>${(t.llm||[]).map(i=>`<option value="${r(i)}" ${i===e.config.judge_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Top K</span><input class="input" type="number" min="1" max="20" name="top_k" value="${r(String(e.config.top_k||4))}" /></label>
        <label class="field"><span class="field-label">Score threshold</span><input class="input" type="number" min="0" max="1" step="0.01" name="score_threshold" value="${r(String(e.config.score_threshold||.35))}" /></label>
        <label class="field"><span class="field-label">\u91CD\u8907\u6B21\u6578</span><input class="input" type="number" min="1" max="5" name="repeats" value="${r(String(e.config.repeats||1))}" /></label>
        <label class="checkbox-field bench-check"><input type="checkbox" name="enable_law_retrieval" ${e.config.enable_law_retrieval?"checked":""} /><span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22</span></label>
        <label class="checkbox-field bench-check"><input type="checkbox" name="judge_enabled" ${e.config.judge_enabled?"checked":""} /><span>LLM judge</span></label>
      </div>
      <label class="field"><span class="field-label">Run \u6A19\u7C64</span><input class="input" name="label" value="${r(e.config.label||Pa())}" /></label>
      <div class="qb-actions" data-bench-actions data-signature="${r(a?`${a.run_id}:${a.status}`:"")}">
        ${rl(a)}
      </div>
    </form>
    <div data-bench-live-wrap data-signature="${r(a?`${a.run_id}:${a.status}:${a.total_cases}`:"")}">${a?cl(a,Fi(e,a)):""}</div>
    <div class="bench-runs-head"><span class="summary-label">\u6B77\u53F2 Run</span><span class="qb-muted">\u540C\u984C\u76EE\u4EE5 fingerprint \u5C0D\u9F4A\uFF0C\u53EF\u5C55\u958B\u9010\u984C\u6BD4\u8F03</span></div>
    <div class="bench-runs" data-bench-runs>${(e.runs||[]).length?e.runs.map(i=>sl(i,n?.run_id===i.run_id)).join(""):'<div class="qb-empty">\u5C1A\u7121 benchmark \u57F7\u884C\u7D00\u9304\u3002</div>'}</div>
    ${n?Dp(n,e.history):""}
  </section>`}function gn(e){let t=(e.runs||[]).find(s=>ur(s.status));return t?e.selectedRun&&e.selectedRun.run_id===t.run_id?e.selectedRun.status&&!ur(e.selectedRun.status)?null:{...t,...e.selectedRun,summary:e.selectedRun.summary||t.summary||{},cases:e.selectedRun.cases||[]}:t:null}function Fi(e,t){return!t||!e.selectedRun||e.selectedRun.run_id!==t.run_id?[]:e.selectedRun.cases||[]}function ll(e,{onNavigate:t=null}={}){let s={models:null,suites:[],runs:[],selectedRun:null,selectedSuiteId:null,history:{},indexVersion:null,config:{label:Pa(),embedding_model:"",llm_model:"",judge_model:"",top_k:4,score_threshold:.35,repeats:1,enable_law_retrieval:!0,judge_enabled:!0},labelTouched:!1,loaded:!1,referenceLoaded:!1,loading:!1,loadAgain:!1,pendingRefreshAll:!1,activeRunId:"",refreshStream:null,tickTimer:null,renderSignature:"",forcedCaseIds:new Set},a=()=>e.querySelector("#performance-panel-benchmark"),n=P=>{let S=new FormData(P);return{label:String(S.get("label")||"").trim()||Pa(),embedding_model:String(S.get("embedding_model")||""),llm_model:String(S.get("llm_model")||""),judge_model:String(S.get("judge_model")||""),top_k:Number(S.get("top_k")||4),score_threshold:Number(S.get("score_threshold")||.35),repeats:Number(S.get("repeats")||1),enable_law_retrieval:P.elements.enable_law_retrieval?.checked??!0,judge_enabled:P.elements.judge_enabled?.checked??!0}},i=()=>JSON.stringify({selectedRunId:s.selectedRun?.run_id||"",references:s.referenceLoaded?[s.indexVersion?.physical_collection||"",(s.models?.models?.embedding||[]).join(","),(s.models?.models?.llm||[]).join(","),(s.suites||[]).map(P=>`${P.id}:${P.name}:${P.item_count}:${P.version}:${P.status}`)]:null,runs:(s.runs||[]).map(P=>`${P.run_id}:${P.label||""}:${P.suite_version||1}`)}),o=()=>{let S=a()?.querySelector("[data-bench-live]"),C=gn(s);if(!S||!C)return;let J=il(C,Fi(s,C)),O=(le,B)=>{let be=S.querySelector(`[data-bench-slot="${le}"]`);be&&be.textContent!==B&&(be.textContent=B)};O("progress-count",`${d(J.completed)} / ${d(J.total)} \u984C`),O("progress-percent",`${J.progress.toFixed(1)}%`),O("progress-eta",ol(J.etaMs)),O("progress-rate",J.ratePerMin===null?"\u901F\u5EA6\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u7D04 ${J.ratePerMin.toFixed(1)} \u984C\uFF0F\u5206`),O("progress-elapsed",`\u5DF2\u57F7\u884C ${Me(J.elapsedMs)}`),O("progress-average",J.averageMs===null?"\u5E73\u5747\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u5E73\u5747 ${Me(J.averageMs)}\uFF0F\u984C`),O("progress-state",C.status==="stopping"?"\u6B63\u5728\u505C\u6B62":"\u57F7\u884C\u4E2D");let z=S.querySelector('[data-bench-slot="progress-bar"]');z&&(z.setAttribute("aria-valuenow",J.progress.toFixed(1)),z.classList.toggle("is-waiting",J.completed===0));let oe=S.querySelector('[data-bench-slot="progress-fill"]');oe&&(oe.style.width=`${J.progress.toFixed(2)}%`)},c=P=>{let S=P.querySelector("[data-bench-actions]");if(!S)return;let C=gn(s),J=C?`${C.run_id}:${C.status}`:"";S.dataset.signature!==J&&(S.dataset.signature=J,S.innerHTML=rl(C))},l=P=>{let S=P.querySelector("[data-bench-live-wrap]");if(!S)return;let C=gn(s),J=C?`${C.run_id}:${C.status}:${C.total_cases}`:"";S.dataset.signature!==J&&(S.dataset.signature=J,S.innerHTML=C?cl(C,Fi(s,C)):"")},u=P=>{let S=P.querySelector("[data-bench-runs]");if(!S)return;let C=s.runs||[],J=[...S.querySelectorAll("[data-run-id]")].map(z=>z.dataset.runId),O=C.map(z=>z.run_id);if(J.join("|")!==O.join("|")){S.innerHTML=C.length?C.map(z=>sl(z,s.selectedRun?.run_id===z.run_id)).join(""):'<div class="qb-empty">\u5C1A\u7121 benchmark \u57F7\u884C\u7D00\u9304\u3002</div>';return}for(let z of C){let oe=S.querySelector(`[data-run-id="${z.run_id}"]`);if(!oe)continue;oe.classList.toggle("is-active",s.selectedRun?.run_id===z.run_id);let le=oe.querySelector('[data-bench-slot="run-label"]');le&&le.textContent!==(z.label||"RAG Benchmark")&&(le.textContent=z.label||"RAG Benchmark");let B=oe.querySelector('[data-bench-slot="run-status"]');B&&B.dataset.status!==(z.status||"")&&(B.dataset.status=z.status||"",B.innerHTML=pr(z.status));let be=oe.querySelector('[data-bench-slot="run-completed"]');if(be){let Ie=`${d(z.completed_cases||0)} / ${d(z.total_cases||0)} \u984C`;be.textContent!==Ie&&(be.textContent=Ie)}let ue=oe.querySelector('[data-bench-slot="run-scores"]'),Ee=tl(z);ue&&ue.dataset.signature!==Ee&&(ue.dataset.signature=Ee,ue.innerHTML=el(z))}},v=P=>{let S=s.selectedRun;if(!S)return;let C=P.querySelector(`.bench-detail[data-run-id="${S.run_id}"]`);if(!C)return;let J=C.querySelector("[data-bench-detail-actions]");if(J){let ue=`${S.status||""}:${S.run_id}`;J.dataset.signature!==ue&&(J.dataset.signature=ue,J.innerHTML=nl(S))}let O=C.querySelector('[data-bench-detail="metrics"]');if(O){let ue=JSON.stringify(S.summary||{});O.dataset.signature!==ue&&(O.dataset.signature=ue,O.innerHTML=Xc(S.summary||{}))}let z=C.querySelector('[data-bench-detail="stages"]');if(z){let ue=JSON.stringify((S.summary||{}).stages||{});z.dataset.signature!==ue&&(z.dataset.signature=ue,z.innerHTML=Zc(S.summary||{}))}let oe=C.querySelector("[data-bench-cases]");if(!oe)return;let le=S.cases||[];if(!le.length)return;let B=oe.querySelector(".notice");B&&B.remove();let be=new Map([...oe.querySelectorAll("details.bench-case")].map(ue=>[Number(ue.dataset.resultId),ue]));for(let ue of le){let Ee=s.history[ue.fingerprint]||[],Ie=Di(ue,Ee),Ne=be.get(Number(ue.id));if(!Ne){oe.insertAdjacentHTML("beforeend",al(ue,Ee)),Ne=oe.lastElementChild,Ne&&(Ne._benchSignature=Ie);continue}if(Ne._benchSignature===Ie||!s.forcedCaseIds.delete(Number(ue.id))&&Ne.contains(document.activeElement))continue;let ke=Ne.open;Ne.innerHTML=Bi(ue,Ee),Ne.open=ke,Ne._benchSignature=Ie}},h=()=>{gn(s)?s.tickTimer||(s.tickTimer=window.setInterval(o,1e3)):s.tickTimer&&(window.clearInterval(s.tickTimer),s.tickTimer=null)},b=()=>{let P=a();P&&(c(P),l(P),u(P),v(P),o(),h())},p=P=>{let S=s.selectedRun;if(!S)return;let C=P.querySelector('[data-bench-detail="metrics"]');C&&(C.dataset.signature=JSON.stringify(S.summary||{}));let J=P.querySelector('[data-bench-detail="stages"]');J&&(J.dataset.signature=JSON.stringify((S.summary||{}).stages||{}));let O=P.querySelector("[data-bench-cases]");if(!O)return;let z=new Map((S.cases||[]).map(oe=>[Number(oe.id),oe]));for(let oe of O.querySelectorAll("details.bench-case")){let le=z.get(Number(oe.dataset.resultId));le&&(oe._benchSignature=Di(le,s.history[le.fingerprint]||[]))}},m=(P=!1)=>{let S=a();if(!S)return;let C=i();if(!P&&s.renderSignature===C){b();return}s.renderSignature=C,s.forcedCaseIds.clear(),S.innerHTML=Bp(s),p(S),b()},y=async({refreshAll:P=!1,runs:S=null}={})=>{if(s.loading){s.loadAgain=!0,s.pendingRefreshAll=s.pendingRefreshAll||P;return}s.loading=!0;try{if(!s.referenceLoaded||P){let[B,be]=await Promise.all([H.benchmarkModels(),H.benchmarkSuites()]);s.models=B,s.suites=be.suites||[],s.indexVersion=B.index_version,s.referenceLoaded=!0,!s.selectedSuiteId&&s.suites.length&&(s.selectedSuiteId=s.suites[0].id),s.config.embedding_model||(s.config.embedding_model=B.models?.embedding?.[0]||""),s.config.llm_model||(s.config.llm_model=B.models?.llm?.[0]||""),s.config.judge_model||(s.config.judge_model=(B.models?.llm||[]).find(ue=>ue!==s.config.llm_model)||"")}let C=S?{runs:S}:await H.benchmarkRuns(30);s.runs=C.runs||[];let J=s.activeRunId,O=s.runs.find(B=>ur(B.status))||null;s.activeRunId=O?.run_id||"";let z=s.selectedRun?.run_id||"";z||(z=O?.run_id||s.runs[0]?.run_id||"");let oe=!!(s.selectedRun&&J&&s.selectedRun.run_id===J);z&&(!s.selectedRun||s.selectedRun.run_id!==z||z===O?.run_id||oe)?s.selectedRun=await H.benchmarkRun(z,!0):z||(s.selectedRun=null),s.loaded=!0,m()}catch(C){if(!s.loaded){s.renderSignature="";let J=a();J&&(J.innerHTML=Fe({tone:"danger",title:"Benchmark \u8CC7\u6599\u8B80\u53D6\u5931\u6557",text:r(C.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}))}}finally{if(s.loading=!1,s.loadAgain){let C=s.pendingRefreshAll;s.loadAgain=!1,s.pendingRefreshAll=!1,y({refreshAll:C})}}},_=()=>{s.refreshStream||(s.refreshStream=Bt("benchmark",(P,S)=>{s.loading||y({runs:S?.snapshot?.runs||null})}))},L=async P=>{try{s.selectedRun=await H.benchmarkRun(P,!0),m()}catch(S){q(S.message||"\u8B80\u53D6 benchmark run \u5931\u6557\u3002","danger")}},M=async P=>{!s.labelTouched&&P.elements.label&&(P.elements.label.value=Pa());let S=n(P);s.config=S;let C=Number(P.elements.suite_id?.value||0);if(!C){q("\u8ACB\u5148\u9078\u64C7 benchmark \u984C\u5EAB\u3002","warn");return}try{await H.startBenchmarkRun({suite_id:C,config:S,actor:"anonymous"}),q("Benchmark \u5DF2\u555F\u52D5\u3002","ok"),s.selectedRun=null,s.config.label=Pa(),s.labelTouched=!1,await y()}catch(J){q(J.message||"Benchmark \u555F\u52D5\u5931\u6557\u3002","danger",8e3)}},w=async P=>{try{await H.stopBenchmarkRun(P),q("\u5DF2\u9001\u51FA\u505C\u6B62\u8A0A\u865F\u3002","info"),await y()}catch(S){q(S.message||"\u505C\u6B62\u5931\u6557\u3002","danger")}},D=async P=>{let S=Number(P.dataset.resultId||0),C=new FormData(P),J={};for(let O of["correctness","grounding","citation","clarity","overall"]){let z=Number(C.get(`score_${O}`));Number.isFinite(z)&&(J[O]=z)}try{await H.reviewBenchmarkResult(S,{reviewer:"anonymous",scores:J,comment:String(C.get("comment")||"")}),q("\u4EBA\u5DE5\u8A55\u5206\u5DF2\u5132\u5B58\u3002","ok"),s.selectedRun&&(s.selectedRun=await H.benchmarkRun(s.selectedRun.run_id,!0),s.forcedCaseIds.add(S)),m()}catch(O){q(O.message||"\u4EBA\u5DE5\u8A55\u5206\u5132\u5B58\u5931\u6557\u3002","danger")}},Q=async P=>{if(P)try{let S=await H.benchmarkFingerprintHistory(P,50);s.history[P]=S.cases||[];let C=s.selectedRun,J=a();if(!C||!J)return;let O=(C.cases||[]).filter(z=>z.fingerprint===P);for(let z of O){let oe=J.querySelector(`details.bench-case[data-result-id="${z.id}"]`);if(!oe)continue;let le=oe.open;oe.innerHTML=Bi(z,s.history[P]),oe.open=le,oe._benchSignature=Di(z,s.history[P])}}catch(S){q(S.message||"\u540C\u984C\u6B77\u53F2\u8B80\u53D6\u5931\u6557\u3002","danger")}},N=async P=>{let S=P.target.closest("[data-bench-action]");if(!S)return;let C=S.dataset.benchAction;C==="open-run"?await L(S.dataset.runId||""):C==="stop"?await w(S.dataset.runId||""):C==="fingerprint-history"&&await Q(S.dataset.fingerprint||"")},ne=async P=>{let S=P.target.closest("[data-bench-form]");S&&(P.preventDefault(),S.dataset.benchForm==="run"?await M(S):S.dataset.benchForm==="human"&&await D(S))},ce=P=>{P&&(P.elements.label&&P.elements.label.value!==s.config.label&&(s.labelTouched=!0),s.config=n(P),P.elements.suite_id&&(s.selectedSuiteId=Number(P.elements.suite_id.value)||s.selectedSuiteId))},ee=P=>{let S=P.target.closest('[data-bench-form="run"]');S&&ce(S)};return e.addEventListener("click",N),e.addEventListener("submit",ne),e.addEventListener("input",ee),e.addEventListener("change",ee),{show(){if(t&&t("benchmark"),!s.labelTouched){s.config.label=Pa();let P=a()?.querySelector('input[name="label"]');P&&(P.value=s.config.label)}_(),y({refreshAll:!s.referenceLoaded})},refresh(){return _(),y({refreshAll:!0})},destroy(){e.removeEventListener("click",N),e.removeEventListener("submit",ne),e.removeEventListener("input",ee),e.removeEventListener("change",ee),s.refreshStream&&s.refreshStream(),s.refreshStream=null,s.tickTimer&&window.clearInterval(s.tickTimer)}}}var Ki={};ys(Ki,{exportCsv:()=>hr,exportableResult:()=>$r,render:()=>km,renderReport:()=>fr,reportError:()=>vr,reportLoading:()=>fn});var Hi=["law","judgment","schema"],bl=[10,25,50,100],dl=500,Fp=["law_name","law_level","law_category","law_modified_date","article_count"],Hp=["jid","court_normalized","title","jdate","matched_laws","citation_count"],zp={A:"\u689D\u6587",C:"\u7AE0\u7BC0"};function br(e){return e?.label||e?.id||"\u8CC7\u6599\u5EAB"}function mr(e,t){let s={};for(let a of e.fields||[]){let n=a.type==="checkbox"?!1:a.type==="multiselect"?[]:"",i=a.default===void 0?n:a.default;s[a.key]=Array.isArray(i)?[...i]:i}return{values:s,page:1,pageSize:t,result:null,sort:null,columnFilters:{},fuzzyTerms:[]}}function Up(e,t){let s=e.visibleWhen;if(!s)return!0;for(let[a,n]of Object.entries(s))if(Array.isArray(n)&&!n.map(String).includes(String(t[a]??"")))return!1;return!0}function Wi(e,t){return(e.fields||[]).filter(s=>Up(s,t))}function Gp(e,t){return`filter-${e.id}-${t}`}function ha(e){return e==null?"":r(String(e))}function zi(e,t,s){let a=s[t.key],n=Gp(e,t.key),i=t.help?`<span class="field-help">${r(t.help)}</span>`:"";if(t.type==="checkbox")return`<div class="field">
      <label class="checkbox-field" for="${n}">
        <input type="checkbox" id="${n}" name="${r(t.key)}" ${a?"checked":""} />
        <span class="checkbox-copy">
          <strong>${r(t.label)}</strong>
          ${t.help?`<span>${r(t.help)}</span>`:""}
        </span>
      </label>
    </div>`;let o=`<label class="field-label" for="${n}">
      <span>${r(t.label)}</span>
      <span class="field-tag">${r(t.key)}</span>
    </label>`;if(t.type==="select"){let c=(t.options||[]).map(l=>`<option value="${ha(l.value)}" ${String(l.value)===String(a??"")?"selected":""}>${r(l.label??l.value)}</option>`).join("");return`<div class="field">${o}
      <select class="select" id="${n}" name="${r(t.key)}">${c}</select>
      ${i}
    </div>`}if(t.type==="multiselect"){let c=new Set((Array.isArray(a)?a:[]).map(String)),l=(t.options||[]).map(u=>`<label class="multi-option">
          <input type="checkbox" name="${r(t.key)}" value="${ha(u.value)}" ${c.has(String(u.value))?"checked":""} />
          <span>${r(u.label??u.value)}</span>
        </label>`).join("");return`<div class="field">${o}
      <div class="multi-select">${l}</div>
      ${i}
    </div>`}return t.type==="number"?`<div class="field">${o}
      <input class="input" type="number" id="${n}" name="${r(t.key)}"
        value="${ha(a)}"
        ${t.min!==void 0?`min="${t.min}"`:""}
        ${t.max!==void 0?`max="${t.max}"`:""}
        step="${t.step??1}"
        placeholder="${ha(t.placeholder||"")}" />
      ${i}
    </div>`:t.type==="date"?`<div class="field">${o}
      <input class="input" type="date" id="${n}" name="${r(t.key)}"
        value="${ha(a)}" />
      ${i}
    </div>`:`<div class="field">${o}
    <input class="input" type="text" id="${n}" name="${r(t.key)}"
      value="${ha(a)}"
      placeholder="${ha(t.placeholder||"")}" />
    ${i}
  </div>`}function ul(e,t,{focusTable:s=!1}={}){let a=Wi(e,t.values),n=[];for(let i=0;i<a.length;i+=1){let o=a[i],c=a[i+1];o.type==="date"&&c&&c.type==="date"?(n.push(`<div class="field-row">${zi(e,o,t.values)}${zi(e,c,t.values)}</div>`),i+=1):n.push(zi(e,o,t.values))}return`<form id="data-filter-form" autocomplete="off">
    <div class="filter-block">
      <div class="filter-head">
        <span class="filter-title">Metadata \u689D\u4EF6</span>
        <button class="filter-reset" type="button" data-action="reset">\u91CD\u8A2D</button>
      </div>
      <div class="filter-fields">${n.join("")}</div>
    </div>
    <div class="sidebar-actions">
      <button class="btn btn-primary" type="submit" id="run-query" ${s?'data-focus-table="true"':""}>
        ${g("search",15)}<span>\u57F7\u884C\u67E5\u8A62</span>
      </button>
    </div>
  </form>`}function gr(e,t,s){let a={...s.values};for(let n of Wi(t,a))if(n.type==="checkbox"){let i=e.querySelector(`[name="${n.key}"]`);a[n.key]=!!i?.checked}else if(n.type==="multiselect")a[n.key]=Array.from(e.querySelectorAll(`[name="${n.key}"]:checked`)).map(i=>i.value);else{let i=e.querySelector(`[name="${n.key}"]`);a[n.key]=i?i.value:""}return a}function vl(e,t){let s={};for(let a of Wi(e,t.values)){let n=t.values[a.key];a.type==="checkbox"?s[a.key]=!!n:a.type==="multiselect"?s[a.key]=Array.isArray(n)?n:[]:a.type==="number"?s[a.key]=n===""||n===null?"":Number(n):s[a.key]=n??""}return s}function Ui(e,t){let s=vl(e,t);return Array.isArray(t.fuzzyTerms)&&t.fuzzyTerms.length&&(s.keywords=[...t.fuzzyTerms]),(e.id==="postgres"||e.id==="parquet")&&t.sort?.key&&(s.sort=`${t.sort.key}:${t.sort.direction}`,s.schema_preview=!0),t.columnFilters&&Object.keys(t.columnFilters).length>0&&(s.column_filters=t.columnFilters),s}function Qp(e){if(e.status==="operational")return"";let t=e.status==="unavailable"?"danger":e.status==="degraded"?"warn":"info";return`<div class="sidebar-notice">${Fe({tone:t,title:`${br(e)} ${ps(e.status).label}`,text:r(e.detail||"\u76EE\u524D\u7121\u6CD5\u4F7F\u7528\u9019\u500B\u8CC7\u6599\u4F86\u6E90\u3002")})}</div>`}function Jp(e,t){return`<label class="field data-source-field">
    <span class="field-label">\u8CC7\u6599\u4F86\u6E90</span>
    <select class="select" name="database">
      ${e.map(s=>{let a=ps(s.status);return`<option value="${r(s.id)}" ${s.id===t?"selected":""}>${r(s.label)} \xB7 ${r(a.label)}</option>`}).join("")}
    </select>
  </label>`}function Vp(e,t,s){if(t.id!=="postgres"&&t.id!=="parquet")return"";let a=Array.isArray(s.fuzzyTerms)?s.fuzzyTerms:[],n=e==="law"?"Fuzzy \u6CD5\u898F\uFF0F\u547D\u4EE4":"Fuzzy \u5224\u6C7A",i=e==="law"?"\u8F38\u5165\u6CD5\u898F\u540D\u7A31\u6216\u76F8\u8FD1\u5B57\u2026":"\u8F38\u5165\u6CD5\u9662\u3001\u6848\u865F\u3001\u6848\u7531\u6216\u76F8\u8FD1\u5B57\u2026";return`<div class="data-fuzzy" data-data-fuzzy data-fuzzy-kind="${e}">
    <div class="data-fuzzy-head">
      <span class="filter-title">${n}</span>
      <span class="field-tag">\u591A\u689D\u4EF6 AND</span>
    </div>
    <div class="data-fuzzy-row">
      <div class="data-fuzzy-values">
        ${a.length?a.map(o=>`<span class="chip data-fuzzy-chip">${r(o)}<button class="data-fuzzy-remove" type="button" data-action="remove-fuzzy-term" data-term="${r(o)}" aria-label="\u79FB\u9664 ${r(o)}">${g("x",9)}</button></span>`).join(""):`<span class="data-fuzzy-placeholder">${i}</span>`}
      </div>
      <button class="data-fuzzy-add" type="button" data-action="open-fuzzy" aria-label="\u52A0\u5165 fuzzy \u689D\u4EF6" aria-haspopup="listbox">${g("plus",13)}</button>
    </div>
    <div class="data-fuzzy-popover" data-data-fuzzy-popover hidden>
      <input class="input" type="search" data-data-fuzzy-search placeholder="${i}" autocomplete="off" />
      <div class="data-fuzzy-results" data-data-fuzzy-results role="listbox" aria-live="polite"></div>
    </div>
  </div>`}function Gi(e,t,s=""){let a=Array.isArray(e.tables)?e.tables:[],n=a.length?a.map(i=>`<button class="schema-item ${String(i.id)===String(s||"")?"is-selected":""}" type="button"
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
  </div>`}function Wp(e){return{postgres:"PostgreSQL \u67E5\u8A62\u4F7F\u7528\u53C3\u6578\u5316\u689D\u4EF6\u8207\u5206\u9801\uFF0C\u50C5\u8B80\u53D6\u8CC7\u6599\u3002",parquet:"Parquet \u67E5\u8A62\u76F4\u63A5\u6383\u63CF\u76EE\u524D\u6700\u65B0\u7684\u5FEB\u7167\uFF1B\u52FE\u9078\u539F\u59CB JSON \u6703\u589E\u52A0\u56DE\u50B3\u91CF\u8207\u6E32\u67D3\u6642\u9593\u3002",qdrant:"Qdrant \u4EE5 embedding \u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5224\u6C7A\uFF1B\u9700\u8981\u5148\u5B8C\u6210\u5411\u91CF\u7D22\u5F15\u3002\u6AA2\u7D22\u7D50\u679C\u53EA\u5305\u542B\u7D22\u5F15\u4E2D\u5BE6\u969B\u5B58\u5728\u7684\u5224\u6C7A\uFF0C\u4E0D\u6703\u7522\u751F\u865B\u69CB\u8CC7\u6599\u3002",indexeddb:"IndexedDB \u53EA\u5728\u9019\u500B\u700F\u89BD\u5668\u5167\u67E5\u8A62\uFF0C\u4E0D\u6703\u7D93\u904E\u4F3A\u670D\u5668\uFF1B\u6E05\u9664\u7DB2\u7AD9\u8CC7\u6599\u5F8C\u7D00\u9304\u6703\u6D88\u5931\u3002"}[e.id]||r(e.detail||"")}function Kp(e){return`<div class="report-empty">
    ${pt({iconName:"table",title:"\u67E5\u8A62\u5831\u8868\u6703\u986F\u793A\u5728\u9019\u88E1",text:r({postgres:"\u4F7F\u7528\u5DE6\u5074 fuzzy \u67E5\u8A62\u52A0\u5165\u6CD5\u898F\u6216\u5224\u6C7A\u689D\u4EF6\uFF0C\u518D\u8996\u9700\u8981\u5C55\u958B\u9032\u968E metadata \u689D\u4EF6\u3002",parquet:"\u4F7F\u7528\u5DE6\u5074 fuzzy \u67E5\u8A62\u52A0\u5165\u689D\u4EF6\uFF0C\u76F4\u63A5\u6383\u63CF\u539F\u59CB Parquet\uFF1B\u53EF\u5C55\u958B\u9032\u968E\u689D\u4EF6\u8ABF\u6574\u6B04\u4F4D\u3002",qdrant:"\u8F38\u5165\u8A9E\u610F\u67E5\u8A62\u5F8C\uFF0C\u4EE5 embedding \u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5DF2\u5EFA\u7ACB\u5411\u91CF\u7D22\u5F15\u7684\u5224\u6C7A\uFF1B\u672A\u7D22\u5F15\u6642\u6703\u660E\u78BA\u986F\u793A\u72C0\u614B\u3002",indexeddb:"\u67E5\u8A62\u5B58\u5728\u9019\u500B\u700F\u89BD\u5668\u7684\u63D0\u554F\u7D00\u9304\u8207\u8A2D\u5B9A\uFF0C\u4E0D\u9700\u8981\u4F3A\u670D\u5668\u3002"}[e.id]||"\u8A2D\u5B9A\u689D\u4EF6\u5F8C\u57F7\u884C\u67E5\u8A62\u3002")})}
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
  </div>`}function fn(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT</div>
        <div class="report-title">${r(br(e))} \u67E5\u8A62\u4E2D</div>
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
  </div>`}function vr(e,t){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT</div>
        <div class="report-title">${r(br(t))} \u67E5\u8A62\u5931\u6557</div>
        <div class="report-sub">\u8ACB\u6C42\u672A\u5B8C\u6210\uFF0C\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u8CC7\u6599\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Fe({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u67E5\u8A62\u7D50\u679C",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="retry">
          ${g("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}function Yp(e){if(!e.length)return'<div class="report-empty-inline">\u9019\u6B21\u67E5\u8A62\u6C92\u6709\u53EF\u5448\u73FE\u7684\u5206\u5E03\u8CC7\u6599\u3002</div>';let t=Math.max(...e.map(s=>Number(s.value)||0),1);return`<div class="distribution">
    ${e.map(s=>{let a=Number(s.value)||0,n=Math.max(1.5,a/t*100);return`<div class="dist-row">
          <span class="dist-label" title="${r(s.label||"\u672A\u5206\u985E")}">${r(s.label||"\u672A\u5206\u985E")}</span>
          <span class="dist-track"><span class="dist-bar" style="width:${n.toFixed(1)}%"></span></span>
          <span class="dist-value">${d(a)}</span>
        </div>`}).join("")}
  </div>`}function hl(e){return e&&(e.database==="postgres"||e.database==="parquet")&&e.table==="law_documents"}function Xp(e){return e&&(e.database==="postgres"||e.database==="parquet")&&e.table==="judgment_documents"}function Zp(e){return e&&e.database==="qdrant"&&String(e.table||"").startsWith("judgment")}function em(e){let t=e._jid||e.jid;return t?`<button class="law-link judgment-link" type="button" data-action="open-judgment"
    data-jid="${r(String(t))}"
    title="\u6AA2\u8996\u300C${r(String(t))}\u300D\u7684\u5224\u6C7A\u539F\u6587">${r(String(t))}${g("chevronRight",12,"law-link-icon")}</button>`:"\u2014"}var tm={jid:"jid",court:"court",court_normalized:"court",title:"title",jdate:"jdate",matched_laws:"matched_laws",citation_count:"citation_count",full_text_length:"full_text_length"};function sm(e,t,s,a=!1,n=!0,i=!1){let o=a?e.key:e.label||e.key,c=n?t?tm[e.key]||e.key:i?e.key:null:null;if(!c)return`<th scope="col">${r(o)}</th>`;let l=s?.key===c,u=l?s.direction:null,v=u==="asc"?"ascending":u==="desc"?"descending":"none",h=u==="asc"?"\u2191":u==="desc"?"\u2193":"\u2195";return`<th scope="col" aria-sort="${v}">
    <button class="table-sort${l?" is-active":""}" type="button"
      data-action="sort-column" data-sort-key="${r(c)}"
      title="\u4F9D${r(o)}\u6392\u5E8F">
      <span>${r(o)}</span>
      <span class="table-sort-icon" aria-hidden="true">${h}</span>
    </button>
  </th>`}function am(e,t){if(!hl(e)||!t)return null;let s=t._law_key||t.law_name;if(!s)return null;let a=e.meta?.dataset,n=t._law_source_type||(a&&a!=="all"?a:"");return{lawKey:String(s),sourceType:String(n||""),lawName:String(t.law_name||"")}}function nm(e,t,s){let a=e[t.key];return a==null||a===""?"\u2014":`<button class="law-link" type="button" data-action="open-law"
    data-law-key="${r(s.lawKey)}"
    data-law-source="${r(s.sourceType)}"
    data-law-name="${r(s.lawName)}"
    title="\u6AA2\u8996\u300C${r(String(a))}\u300D\u7684\u5B8C\u6574\u6CD5\u898F\u5831\u8868">${r(String(a))}${g("chevronRight",12,"law-link-icon")}</button>`}function $l(e,{useColumnKeys:t=!1,sortable:s=!0,sortableAll:a=!1,searchValues:n=null,compact:i=!1}={}){let o=Array.isArray(e.columns)?e.columns:[],c=Array.isArray(e.rows)?e.rows:[],l=(e.page-1)*e.page_size,u=hl(e),v=Xp(e),h=Zp(e),b=e.meta?.sort||null,p=n?`<tr class="schema-search-row">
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
      </tr>`:"";return o.length?c.length?`<div class="report-table-head">
      <span class="report-section-title">\u8CC7\u6599\u5217</span>
      <span class="muted" style="font-size:11px">${d(c.length)} rows \xB7 \u7B2C ${e.page} \u9801${u?" \xB7 \u9EDE\u9078\u6CD5\u898F\u540D\u7A31\u53EF\u6AA2\u8996\u5B8C\u6574\u689D\u6587":v?" \xB7 \u9EDE\u9078\u6848\u865F\u53EF\u6AA2\u8996\u5224\u6C7A\u539F\u6587 \xB7 \u6B04\u4F4D\u6A19\u984C\u53EF\u6392\u5E8F":h?" \xB7 \u9EDE\u9078\u6848\u865F\u53EF\u6AA2\u8996\u5224\u6C7A\u539F\u6587 \xB7 \u4F9D\u76F8\u4F3C\u5EA6\u6392\u5E8F":""}</span>
    </div>
    <div class="table-wrap">
      <table class="data-table${i?" is-compact":""}">
        <thead>${p}<tr>
          <th scope="col" class="cell-index-head">#</th>
          ${o.map(m=>sm(m,v,b,t,s,a)).join("")}
        </tr></thead>
        <tbody>
          ${c.map((m,y)=>`<tr>
                <td class="cell-mono cell-empty cell-index">${l+y+1}</td>
                ${o.map(_=>{if((v||h)&&_.key==="jid")return`<td class="cell-jid">${em(m)}</td>`;let L=u&&_.key==="law_name"?am(e,m):null;if(L)return`<td>${nm(m,_,L)}</td>`;let w={date:"cell-date",datetime:"cell-datetime",duration:"cell-duration",number:"cell-number"}[_.type];return`<td${w?` class="${w}"`:""}>${zn(m[_.key],_.type||"text")}</td>`}).join("")}
              </tr>`).join("")}
        </tbody>
      </table>
    </div>`:`<div class="report-table-head">
        <span class="report-section-title">\u8CC7\u6599\u5217</span>
        <span class="muted" style="font-size:11px">0 rows</span>
      </div>
      ${pt({iconName:"filter",title:"\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u8CC7\u6599",text:"\u653E\u5BEC\u65E5\u671F\u5340\u9593\u3001\u964D\u4F4E\u689D\u6587\u6578\u4E0B\u9650\uFF0C\u6216\u6E05\u9664\u95DC\u9375\u5B57\u5F8C\u518D\u8A66\u4E00\u6B21\u3002"})}`:`<div class="report-table-head">
      <span class="report-section-title">\u8CC7\u6599\u5217</span>
      <span class="muted" style="font-size:11px">\u6B64\u8CC7\u6599\u4F86\u6E90\u6C92\u6709\u8868\u683C\u6B04\u4F4D</span>
    </div>`}function rm(e){let t=Number(e.total)||0,s=Number(e.page_size)||25,a=Number(e.page)||1,n=Math.max(1,Math.ceil(t/s)),i=t?(a-1)*s+1:0,o=Math.min(a*s,t);return`<div class="pagination-bar">
    <div class="pagination-info">
      \u7B2C <strong>${a}</strong> / ${n} \u9801 \xB7
      \u986F\u793A ${d(i)}\u2013${d(o)} / ${d(t)} \u7B46
    </div>
    <div class="pagination-actions">
      <label class="page-size">\u6BCF\u9801
        <select class="select" data-page-size aria-label="\u6BCF\u9801\u7B46\u6578">
          ${bl.map(c=>`<option value="${c}" ${c===s?"selected":""}>${c}</option>`).join("")}
        </select>
      </label>
      <button class="page-btn" type="button" data-action="prev-page" ${a<=1?"disabled":""} aria-label="\u4E0A\u4E00\u9801">${g("chevronLeft",13)}</button>
      <span class="page-btn" aria-hidden="true">${a}</span>
      <button class="page-btn" type="button" data-action="next-page" ${a>=n?"disabled":""} aria-label="\u4E0B\u4E00\u9801">${g("chevronRight",13)}</button>
    </div>
  </div>`}function yl(e){return!Array.isArray(e)||!e.length?"":`<div class="warnings">${e.map(t=>`<div class="warning-line">${r(t)}</div>`).join("")}</div>`}function fr(e){let t=Array.isArray(e.rows)?e.rows:[],s=Array.isArray(e.columns)?e.columns:[],a=Array.isArray(e.summary)?e.summary:[],n=Array.isArray(e.distribution)?e.distribution:[],i=Number(e.total)||0,o=e.query_text||"",c=e.database||"",l=e.status||"ok",u=e.meta?.table_label||e.table||e.label||"query result";return`<div class="report-card" data-database="${r(c)}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT \xB7 ${r(String(c).toUpperCase())}</div>
        <div class="report-title">
          ${r(e.label||c)}
          ${De(l)}
          <span class="chip">${r(u)}</span>
        </div>
        <div class="report-sub">
          ${d(i)} \u7B46\u7B26\u5408 \xB7
          ${Me(e.duration_ms)} \xB7
          ${r(String(c).toUpperCase())} / ${r(String(e.table||"\u2014"))}
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-csv" ${t.length?"":"disabled"}>${g("download",14)}<span>CSV</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-json" ${t.length?"":"disabled"}>${g("file",14)}<span>JSON</span></button>
      </div>
    </div>

    ${e.message?`<div class="report-alert">${Fe({tone:l==="not_configured"?"info":l==="danger"?"danger":"warn",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:r(e.message)})}</div>`:""}

    ${a.length?`<div class="summary-strip">
            ${a.slice(0,4).map(v=>`<div class="summary-item">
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
        ${Yp(n)}
      </div>
      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5BE6\u969B\u67E5\u8A62\u8A9E\u53E5</span>
          <span class="muted" style="font-size:10.5px">${r(e.database==="indexeddb"?"client-side":"read-only")}</span>
        </div>
        <div class="query-box">
          <pre class="query-code">${r(o||"\u2014")}</pre>
          <button class="btn btn-secondary btn-sm btn-copy" type="button" data-action="copy-query">
            ${g("copy",12)}<span>\u8907\u88FD</span>
          </button>
        </div>
        ${yl(e.warnings)}
      </div>
    </div>

    ${s.length||t.length?$l(e,{compact:!0,sortableAll:!0,searchValues:e.meta?.searchable?e.meta.column_filters||{}:null}):""}
    ${i||s.length?rm({...e,total:i,page:Number(e.page)||1,page_size:Number(e.page_size)||25}):""}
  </div>`}function pl(e){return`<div class="report-card schema-preview">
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
  </div>`}function Qi(e,t,{columnFilters:s={},searchEnabled:a=!1}={}){let n=Array.isArray(e.columns)?e.columns:[],i=Array.isArray(e.rows)?e.rows:[],o=e.message?`<div class="report-alert">${Fe({tone:e.status==="ok"?"info":"warn",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:r(e.message)})}</div>`:"";return`<div class="report-card schema-preview">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SCHEMA PREVIEW \xB7 ${r(String(e.database||"").toUpperCase())}</div>
        <div class="report-title">
          ${r(t||e.table||"\u8CC7\u6599\u8868")}
          ${De(e.status||"ok")}
        </div>
        <div class="report-sub">
          ${r(String(e.database||""))} / ${r(String(e.table||"\u2014"))} \xB7 ${n.length} \u6B04\u4F4D \xB7 \u524D ${i.length} \u7B46
        </div>
      </div>
    </div>
    ${o}
    ${$l({...e,page:1,page_size:10},{useColumnKeys:!0,sortable:!0,sortableAll:!0,searchValues:a?s:null})}
    ${yl(e.warnings)}
    <div class="schema-preview-footer">
      <span>\u9810\u89BD\u524D ${d(i.length)} \u7B46</span>
      <strong>\u5171 ${d(e.total)} \u7B46</strong>
    </div>
  </div>`}function ml(e,t){return`<div class="report-card schema-preview">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SCHEMA PREVIEW</div>
        <div class="report-title">${r(t||"\u8CC7\u6599\u8868")}</div>
        <div class="report-sub">\u7121\u6CD5\u8B80\u53D6\u8CC7\u6599\u8868\u9810\u89BD\u3002</div>
      </div>
    </div>
    ${Fe({tone:"danger",title:"\u8B80\u53D6\u5931\u6557",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
  </div>`}function im(e){return`<div class="report-empty">
    ${pt({iconName:"table",title:"\u9078\u64C7\u8CC7\u6599\u8868\u9810\u89BD",text:`\u5F9E\u5DE6\u5074 ${br(e)} \u7684 Schema \u6E05\u55AE\u9EDE\u9078\u8CC7\u6599\u8868\uFF0C\u9019\u88E1\u6703\u986F\u793A\u6B04\u4F4D\u540D\u7A31\u3001\u524D 10 \u7B46\u8CC7\u6599\u8207\u7E3D\u7B46\u6578\u3002`})}
  </div>`}function Ji(e){return e.is_current===!0?De("ok","\u73FE\u884C"):e.law_abandon_note?De("empty","\u5DF2\u5EE2\u6B62"):e.is_current===!1?De("empty","\u6B77\u53F2\u7248\u672C"):De("not_configured","\u72C0\u614B\u672A\u63D0\u4F9B")}function ft(e,t){return`<div class="law-meta-item">
    <div class="law-meta-label">${r(e)}</div>
    <div class="law-meta-value">${t||"\u2014"}</div>
  </div>`}function $a(e){return e?_s(e):"\u2014"}function om(e){return e?.meta?.metadata_source==="postgresql"?"PostgreSQL metadata":e?.meta?.metadata_source==="parquet"?"Parquet snapshot":"\u2014"}function Vi(e,t){return t?`<div class="report-section">
    <div class="report-section-head">
      <span class="report-section-title">${r(e)}</span>
    </div>
    <div class="law-text-block">${r(String(t).trim())}</div>
  </div>`:""}function cm(e,t,{open:s=!1}={}){return t?`<details class="report-section law-disclosure" data-law-history ${s?"open":""}>
    <summary class="law-disclosure-summary">
      <span class="report-section-title">${r(e)}</span>
      <span class="law-disclosure-hint">\u9810\u8A2D\u6536\u5408 \xB7 \u9EDE\u64CA\u5C55\u958B</span>
      ${g("chevronDown",14,"law-disclosure-chevron")}
    </summary>
    <div class="law-text-block">${r(String(t).trim())}</div>
  </details>`:""}function lm(e){let t=Array.isArray(e)?e:[],s=t.map(a=>{let n=a?.name||a?.url||"";return n?a.url?`<a class="law-attachment" href="${r(Xt(a.url))}" target="_blank" rel="noopener noreferrer">
          ${g("file",12)}<span>${r(n)}</span>${g("external",11)}
        </a>`:`<span class="law-attachment">${g("file",12)}<span>${r(n)}</span></span>`:""}).filter(Boolean).join("");return s?`<div class="report-section">
    <div class="report-section-head">
      <span class="report-section-title">\u9644\u4EF6</span>
      <span class="muted">${d(t.length)}</span>
    </div>
    <div class="law-attachment-list">${s}</div>
  </div>`:""}function wl(e){return String(e||"").replace(/\s+/g,"").replace(/^第/,"").replace(/條$/,"").replace(/之/g,"-")}function dm(e){let t=Array.isArray(e.articles)?e.articles:[],s=t.filter(o=>o.article_type==="C").length,a=t.length-s,n=s?`${d(a)} \u689D \xB7 ${d(s)} \u7AE0\u7BC0`:`${d(a)} \u689D`,i=t.map(o=>{let c=String(o.article_content||"").trim();if(!c)return"";if(o.article_type==="C")return`<div class="law-chapter">${r(c)}</div>`;let l=zp[o.article_type]||o.article_type;return`<article class="law-article"
        data-article-no="${r(wl(o.article_no))}">
        <div class="law-article-head">
          <span class="law-article-no">${r(o.article_no||"\u689D\u6587")}</span>
          ${l&&l!=="\u689D\u6587"?`<span class="chip">${r(l)}</span>`:""}
        </div>
        <div class="law-article-text">${r(c)}</div>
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
  </div>`}function um(){return`<div class="law-jump-float">
    <input class="input law-article-jump-input law-jump-input"
      id="law-article-jump-float" type="text" inputmode="numeric"
      autocomplete="off" placeholder="\u8DF3\u81F3\u7B2C\u5E7E\u689D" aria-label="\u8DF3\u81F3\u6307\u5B9A\u689D\u6587" />
    <button class="btn btn-secondary btn-sm" type="button"
      data-action="jump-article" data-jump-input="law-article-jump-float">\u8DF3\u81F3</button>
  </div>`}function Oa(){return`<button class="btn btn-secondary btn-sm" type="button" data-action="back-to-results">
    ${g("chevronLeft",14)}<span>\u8FD4\u56DE\u67E5\u8A62\u7D50\u679C</span>
  </button>`}function pm(e){return`<div class="law-report">
    <div class="law-report-topbar">
      ${Oa()}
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
  </div>`}function mm(e,t){return`<div class="law-report">
    <div class="law-report-topbar">
      ${Oa()}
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
        ${Fe({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u6CD5\u898F\u5831\u8868",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      </div>
    </div>
  </div>`}function gm(e){let t=Array.isArray(e.versions)?e.versions:[];if(t.length<1)return"";let s=e.selected_version_id??"";return`<label class="law-version-select">
    <span>\u689D\u6587\u7248\u672C</span>
    <select class="select" data-action="select-law-version" aria-label="\u9078\u64C7\u6CD5\u898F\u689D\u6587\u7248\u672C">
      ${t.map(a=>{let n=String(a.update_date||"").match(/\d{4}\/\d{1,2}\/\d{1,2}/)?.[0]||"",i=[`#${a.version_id}`,a.is_current?"\u76EE\u524D":"\u6B77\u53F2",n,a.article_count_for_law?`${d(a.article_count_for_law)} \u7B46`:"\u7121\u689D\u6587\u5FEB\u7167"].filter(Boolean).join(" \xB7 ");return`<option value="${r(a.version_id)}" ${String(a.version_id)===String(s)?"selected":""}>${r(i)}</option>`}).join("")}
    </select>
  </label>`}function fm(e){let t=e.change_summary||{},s=Object.values(t).reduce((o,c)=>o+(Number(c)||0),0),a=Array.isArray(e.changes)?e.changes:[];if(!e.changes_available&&!s)return"";let n={added:"\u65B0\u589E",modified:"\u4FEE\u6539",removed:"\u79FB\u9664"},i=["added","modified","removed"].map(o=>`${n[o]} ${d(t[o]||0)}`).join(" \xB7 ");return`<details class="report-section law-version-changes">
    <summary>
      <span class="report-section-title">\u7248\u672C\u8B8A\u66F4</span>
      <span class="muted">${r(i)}</span>
    </summary>
    <div class="law-version-change-list">
      ${a.length?a.slice(0,20).map(o=>{let c=o.change_type==="added"?"badge-ok":o.change_type==="removed"?"badge-danger":"badge-warn",l=o.before_content?`<details><summary>\u8B8A\u66F4\u524D</summary><pre>${r(o.before_content)}</pre></details>`:"",u=o.after_content?`<details><summary>\u8B8A\u66F4\u5F8C</summary><pre>${r(o.after_content)}</pre></details>`:"";return`<div class="law-version-change">
                  <div class="law-version-change-head">
                    <span class="badge ${c}">${r(n[o.change_type]||o.change_type)}</span>
                    <strong>${r(o.article_no||o.article_key)}</strong>
                  </div>
                  ${l}${u}
                </div>`}).join(""):'<div class="report-empty-inline">\u6B64\u7248\u672C\u6C92\u6709\u53EF\u986F\u793A\u7684\u689D\u6587\u8B8A\u66F4\u3002</div>'}
      ${e.changes_truncated?'<div class="report-empty-inline">\u50C5\u986F\u793A\u524D 20 \u7B46\u8B8A\u66F4\uFF1BAPI \u56DE\u50B3\u4E0A\u9650 200 \u7B46\u3002</div>':""}
    </div>
  </details>`}function bm(e,{database:t="",lawPage:s=1,historyOpen:a=!1}={}){let n=Array.isArray(e.warnings)?e.warnings:[],i=e.law_name||e.law_key||"\u6CD5\u898F",o=(Array.isArray(e.articles)?e.articles:[]).filter(y=>y.article_type!=="C").length,c=om(e),l=e.meta?.articles_source==="postgresql"?"PostgreSQL \u689D\u6587\u7248\u672C":e.meta?.articles_source==="parquet"?"Parquet \u689D\u6587":"\u689D\u6587\u672A\u63D0\u4F9B",u=e.meta?.snapshot||"",v=e.meta?.articles_source==="postgresql"&&e.selected_version_id!==null&&e.selected_version_id!==void 0?`\u689D\u6587\u7248\u672C #${e.selected_version_id}`:"",h=[c,l,v,u].filter(Boolean).join(" \xB7 "),b=e.source_type==="law"?"\u6CD5\u5F8B":e.source_type==="order"?"\u547D\u4EE4":e.source_type||"\u2014",p=e.version||{},m=[ft("\u6CD5\u898F\u4F4D\u968E",r(e.law_level||"\u2014")),ft("\u6CD5\u898F\u985E\u5225",r(e.law_category||"\u2014")),ft("\u7570\u52D5\u65E5\u671F",$a(e.law_modified_date)),ft("\u751F\u6548\u65E5\u671F",$a(e.law_effective_date)),ft("\u689D\u6587\u6578",d(e.article_count)),ft("\u8CC7\u6599\u72C0\u614B",Ji(e)),ft("\u82F1\u8B6F\u540D\u7A31",r(e.eng_law_name||"\u2014")),ft("\u6CD5\u898F\u8B58\u5225",`<span class="mono">${r(e.law_key||"\u2014")}</span>`)];return p.first_seen_version_id!==null&&p.first_seen_version_id!==void 0&&m.push(ft("\u9996\u6B21\u6536\u9304\u7248\u672C",`#${r(p.first_seen_version_id)}`)),p.last_seen_version_id!==null&&p.last_seen_version_id!==void 0&&m.push(ft("\u6700\u5F8C\u6536\u9304\u7248\u672C",`#${r(p.last_seen_version_id)}`)),p.last_seen_at&&m.push(ft("\u6700\u5F8C\u6536\u9304\u6642\u9593",r(_e(p.last_seen_at)))),p.selected_version_id!==null&&p.selected_version_id!==void 0&&m.push(ft("\u689D\u6587\u7248\u672C",`#${r(p.selected_version_id)} \xB7 ${e.meta?.selected_version_is_current?"\u76EE\u524D":"\u6B77\u53F2"}`)),`<div class="law-report">
    <div class="law-report-topbar">
      ${Oa()}
      <span class="law-report-origin" title="${r(h)}">${r(h)}</span>
    </div>
    <div class="report-card law-report-card" data-database="${r(t)}">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">LAW REPORT \xB7 ${r(String(t||c).toUpperCase())}</div>
          <div class="report-title">
            ${r(i)}
            ${Ji(e)}
            <span class="chip">${r(b)}</span>
          </div>
          <div class="report-sub">
            ${r([e.law_level,e.law_category].filter(Boolean).join(" \xB7 ")||"\u2014")} \xB7 ${d(e.article_count)} \u689D \xB7 \u7570\u52D5 ${$a(e.law_modified_date)}
          </div>
        </div>
        <div class="report-actions">
          ${gm(e)}
          ${e.law_url?`<a class="btn btn-secondary btn-sm" href="${r(e.law_url)}" target="_blank" rel="noopener noreferrer">${g("external",14)}<span>\u4F86\u6E90\u7DB2\u7AD9</span></a>`:""}
        </div>
      </div>

      ${n.length?`<div class="report-alert">${Fe({tone:e.status==="degraded"?"warn":"info",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:n.map(y=>r(y)).join("<br />")})}</div>`:""}

      <div class="summary-strip">
        <div class="summary-item">
          <div class="summary-label">\u689D\u6587\u6578</div>
          <div class="summary-value">${d(e.article_count)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u7570\u52D5\u65E5\u671F</div>
          <div class="summary-value">${$a(e.law_modified_date)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u6CD5\u898F\u4F4D\u968E</div>
          <div class="summary-value">${r(e.law_level||"\u2014")}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u76EE\u524D\u72C0\u614B</div>
          <div class="summary-value">${Ji(e)}</div>
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u6CD5\u898F\u8CC7\u8A0A</span>
          <span class="muted" style="font-size:10.5px">${r(c)}</span>
        </div>
        <div class="law-meta-grid">${m.join("")}</div>
      </div>

      ${fm(e)}
      ${Vi("\u6CD5\u898F\u524D\u8A00",e.law_foreword)}
      ${cm("\u6CD5\u898F\u6CBF\u9769",e.law_histories,{open:a})}
      ${Vi("\u751F\u6548\u8AAA\u660E",e.law_effective_note)}
      ${Vi("\u5EE2\u6B62\u8AAA\u660E",e.law_abandon_note)}
      ${lm(e.attachments)}
      ${dm(e)}
    </div>
    ${o>100?um():""}
  </div>`}function vm(e){return`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Oa()}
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
  </div>`}function hm(e,t){return`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Oa()}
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
        ${Fe({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u5224\u6C7A\u539F\u6587",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      </div>
    </div>
  </div>`}function $m(e){let t=String(e||"").trim();return t?`<button class="law-link judgment-citation-law" type="button"
    data-action="open-law"
    data-law-key="${r(t)}"
    data-law-source=""
    data-law-name="${r(t)}"
    title="\u6AA2\u8996\u300C${r(t)}\u300D\u7684\u5B8C\u6574\u6CD5\u898F\u5831\u8868">${r(t)}${g("chevronRight",12,"law-link-icon")}</button>`:"\u2014"}function ym(e){let t=new Map;for(let s of Array.isArray(e.citations)?e.citations:[]){let a=String(s.law_name||"").trim();if(!a)continue;t.has(a)||t.set(a,new Set);let n=String(s.article_no||"").trim();n&&t.get(a).add(n)}return t.size?`<div class="judgment-citation-groups">
    ${[...t.entries()].map(([s,a])=>`<div class="judgment-citation-group">
          ${$m(s)}
          <span class="judgment-citation-articles">${[...a].map(n=>r(n)).join("\u3001")||"\u2014"}</span>
        </div>`).join("")}
  </div>`:'<div class="report-empty-inline">\u9019\u7B46\u5224\u6C7A\u6C92\u6709\u53EF\u986F\u793A\u7684\u5F15\u7528\u660E\u7D30\u3002</div>'}function wm(e,{database:t="postgres"}={}){let s=Array.isArray(e.matched_laws)?e.matched_laws:[],a=e.title||e.jid||"\u5224\u6C7A",n=String(e.full_text||""),i=Number(e.full_text_length)||n.length||0,o=["PostgreSQL \u5224\u6C7A\u6587\u4EF6",e.source_archive].filter(Boolean).join(" \xB7 "),c=[ft("\u6848\u865F",r(e.jid||"\u2014")),ft("\u5E74\u5EA6",r(e.jyear||"\u2014")),ft("\u5B57\u5225",r(e.jcase||"\u2014")),ft("\u865F\u78BC",r(e.jno||"\u2014")),ft("\u6CD5\u9662",r(e.court||"\u2014")),ft("\u6848\u7531",r(e.title||"\u2014")),ft("\u88C1\u5224\u65E5\u671F",$a(e.jdate)),ft("\u4F86\u6E90\u58D3\u7E2E\u6A94",r(e.source_archive||"\u2014")),ft("\u5168\u6587\u9577\u5EA6",`${d(i)} \u5B57`),ft("\u5F15\u7528\u6578",d(e.citation_count))];return e.import_run_id!==null&&e.import_run_id!==void 0&&c.push(ft("\u532F\u5165 Run",`#${r(e.import_run_id)}`)),`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Oa()}
      <span class="law-report-origin" title="${r(o)}">${r(o)}</span>
    </div>
    <div class="report-card law-report-card judgment-report-card" data-database="${r(t)}">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">JUDGMENT REPORT \xB7 ${r(String(t).toUpperCase())}</div>
          <div class="report-title">
            ${r(a)}
            <span class="chip">\u5224\u6C7A\u6587\u4EF6</span>
          </div>
          <div class="report-sub">
            ${r(e.court||"\u2014")} \xB7 ${$a(e.jdate)} \xB7
            ${d(i)} \u5B57
          </div>
        </div>
        <div class="report-actions">
          ${e.pdf_url?`<a class="btn btn-secondary btn-sm" href="${r(e.pdf_url)}" target="_blank" rel="noopener noreferrer">${g("external",14)}<span>PDF</span></a>`:""}
        </div>
      </div>

      <div class="summary-strip">
        <div class="summary-item">
          <div class="summary-label">\u88C1\u5224\u65E5\u671F</div>
          <div class="summary-value">${$a(e.jdate)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u6CD5\u9662</div>
          <div class="summary-value summary-value-text">${r(e.court||"\u2014")}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u547D\u4E2D\u6CD5\u898F</div>
          <div class="summary-value">${d(s.length)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u5F15\u7528\u6578</div>
          <div class="summary-value">${d(e.citation_count)}</div>
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5224\u6C7A\u8CC7\u8A0A</span>
          <span class="muted" style="font-size:10.5px">${r(e.jid||"")}</span>
        </div>
        <div class="law-meta-grid">${c.join("")}</div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u547D\u4E2D\u6CD5\u898F\u8207\u5F15\u7528</span>
          <span class="muted">${d(s.length)} \u6CD5\u898F \xB7 ${d(e.citation_count)} \u5F15\u7528</span>
        </div>
        ${ym(e)}
      </div>

      <div class="report-section judgment-text-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5224\u6C7A\u539F\u6587</span>
          <span class="muted">${d(i)} \u5B57</span>
        </div>
        ${n?`<div class="judgment-fulltext">${r(n)}</div>`:'<div class="report-empty-inline">\u9019\u7B46\u5224\u6C7A\u6C92\u6709\u53EF\u986F\u793A\u7684\u5168\u6587\u3002</div>'}
      </div>
    </div>
  </div>`}function gl(e){return`"${(e==null?"":typeof e=="object"?JSON.stringify(e):String(e)).replace(/"/g,'""')}"`}function hr(e){let t=e.columns||[],s=e.rows||[],a=[["#",...t.map(i=>i.label||i.key)].map(gl).join(",")],n=((Number(e.page)||1)-1)*(Number(e.page_size)||25);return s.forEach((i,o)=>{a.push([n+o+1,...t.map(c=>i[c.key])].map(gl).join(","))}),`\uFEFF${a.join(`\r
`)}`}function $r(e){return{...e,rows:(e.rows||[]).map(t=>{let s={};for(let[a,n]of Object.entries(t))a.startsWith("_")||(s[a]=n);return s})}}function _m(e){return e==="rag"?"RAG \u63D0\u554F":e==="data"?"\u8CC7\u6599\u67E5\u8A62":e||"\u5176\u4ED6"}async function fl(e,t){let s=performance.now(),a=vl(e,t),n=String(a.store||"query_history"),i=String(a.keyword||""),o=t.page,c=t.pageSize,l=[],u=[],v=[],h=[];if(n==="audit_events"){try{let w=Number(await sa("audit.last_event_id",0))||0,D=await H.versioningAudit({since_id:w,limit:500}),Q=Array.isArray(D?.events)?D.events:[];Q.length&&await Jc(Q.map(ne=>({...ne,dataset:"judgment"})));let N=Number(D?.latest_event_id||0);N>w&&await mn("audit.last_event_id",N)}catch(w){l.push(`\u7248\u672C audit \u540C\u6B65\u5931\u6557\uFF1A${w.message||w}`)}u=(await Vc({keyword:i,limit:dl})).map(w=>({created_at:w.created_at,dataset:w.dataset,issue_month:w.issue_month,change_type:w.change_type,jid:w.jid,detail:w.detail})),v=[{key:"created_at",label:"\u6642\u9593",type:"datetime"},{key:"dataset",label:"\u8CC7\u6599\u96C6",type:"text"},{key:"issue_month",label:"\u6708\u4EFD",type:"mono"},{key:"change_type",label:"\u8B8A\u66F4",type:"status"},{key:"jid",label:"\u6848\u865F",type:"mono"},{key:"detail",label:"\u6458\u8981",type:"longtext"}];let M=new Map;u.forEach(w=>M.set(w.change_type||"unknown",(M.get(w.change_type||"unknown")||0)+1)),h=Array.from(M.entries()).map(([w,D])=>({label:w,value:D})).sort((w,D)=>D.value-w.value)}else if(n==="settings"){u=(await Kc({keyword:i})).map(w=>({key:w.key,value:Yc(w.value),updated_at:w.updated_at})),v=[{key:"key",label:"\u8A2D\u5B9A\u9375",type:"mono"},{key:"value",label:"\u503C",type:"longtext"},{key:"updated_at",label:"\u66F4\u65B0\u6642\u9593",type:"datetime"}];let M=new Map;u.forEach(w=>{let D=String(w.key||"").split(".")[0]||"\u5176\u4ED6";M.set(D,(M.get(D)||0)+1)}),h=Array.from(M.entries()).map(([w,D])=>({label:w,value:D})).sort((w,D)=>D.value-w.value)}else{u=(await lr({keyword:i,limit:dl})).map(w=>({kind:_m(w.kind),title:w.title,detail:w.detail,created_at:w.created_at})),v=[{key:"kind",label:"\u985E\u578B",type:"text"},{key:"title",label:"\u67E5\u8A62\u5167\u5BB9",type:"longtext"},{key:"detail",label:"\u6458\u8981",type:"longtext"},{key:"created_at",label:"\u6642\u9593",type:"datetime"}];let M=new Map;u.forEach(w=>M.set(w.kind,(M.get(w.kind)||0)+1)),h=Array.from(M.entries()).map(([w,D])=>({label:w,value:D})).sort((w,D)=>D.value-w.value)}let b=u.length,p=(o-1)*c,m=u.slice(p,p+c),y=Math.round(performance.now()-s),_=Uc();return _&&l.push("IndexedDB \u7121\u6CD5\u4F7F\u7528\uFF0C\u8CC7\u6599\u66AB\u5B58\u5728\u8A18\u61B6\u9AD4\uFF0C\u91CD\u65B0\u6574\u7406\u5F8C\u6703\u6D88\u5931\u3002"),{database:"indexeddb",label:"IndexedDB",status:_?"degraded":"ok",message:_?"\u700F\u89BD\u5668\u4E0D\u5141\u8A31\u4F7F\u7528 IndexedDB\uFF0C\u672C\u9801\u6539\u7528\u8A18\u61B6\u9AD4\u66AB\u5B58\u3002":null,table:n,columns:v,rows:m,total:b,page:o,page_size:c,duration_ms:y,summary:[{label:"\u7B26\u5408\u7B46\u6578",value:String(b)},{label:"\u76EE\u524D\u9801\u9762",value:`${m.length} \u7B46`},{label:"\u5132\u5B58\u6A21\u5F0F",value:un()==="indexeddb"?"IndexedDB":"\u8A18\u61B6\u9AD4"},{label:"\u67E5\u8A62\u8017\u6642",value:`${y} ms`}],distribution:h,query_text:`INDEXEDDB OPEN 'judgment-console'
OBJECT STORE '${n}'
FILTER ${i?`keyword \u2248 '${i}'`:"1 = 1"}
ORDER BY created_at DESC
LIMIT ${c} OFFSET ${p}`,warnings:l,meta:{store:n,filters:a,client_side:!0}}}async function km(e,t){let s=!1,a=null,n=[],i="law",o=null,c={},l=0,u=25,v=Zt("data",Hi,""),h=v==="schema"?"schema":"query",b=null,p=null,m=0,y=[],_=null,L=-1,M=0,w=0,D=null,Q=null,N=null;e.innerHTML=`<section class="page data-page">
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
          ${g("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <div class="processing-summary judgment-stats-cards" id="data-judgment-stats" aria-label="\u91D1\u878D\u6848\u4EF6\u4F54\u6BD4">
      ${Cs(null,{loading:!0})}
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
  </section>`;let ne=e.querySelector("#query-sidebar"),ce=e.querySelector("#db-options-wrap"),ee=e.querySelector("#filter-area"),P=e.querySelector("#schema-area"),S=e.querySelector("#query-main"),C=e.querySelector("#schema-suggest-popover"),J=e.querySelector("#catalog-meta"),O=e.querySelector("#refresh-catalog"),z=e.querySelector("#data-judgment-stats"),oe=I=>n.find(U=>U.id===I),le=()=>oe(i)?.databases||[],B=I=>le().find(U=>U.id===I),be=(I,U)=>`${I}:${U}`,ue=(I,U=i)=>c[be(U,I.id)],Ee=(I,U)=>{mn(I,U).catch(()=>{})},Ie=()=>{if(!a){J.textContent="CATALOG \xB7 \u96E2\u7DDA",J.className="badge badge-danger badge-mono";return}let I=le(),U=I.filter(ae=>ae.available).length,V=oe(i);J.textContent=`CATALOG \xB7 ${V?.label||i} \xB7 ${U}/${I.length} \u53EF\u7528`,J.className="badge badge-neutral badge-mono"},Ne=I=>{S.innerHTML=Kp(I)},Ue=()=>{let I=Q?.returnScroll??N?.returnScroll;Q=null,N=null;let U=B(o),V=U?ue(U):null;h==="schema"&&p?.result?S.innerHTML=Qi(p.result,K(U,p.tableId),{columnFilters:p.columnFilters||{},searchEnabled:U.id==="postgres"||U.id==="parquet"}):V?.result?S.innerHTML=fr(V.result):U&&Ne(U),typeof I=="number"&&window.requestAnimationFrame(()=>window.scrollTo({top:I,behavior:"smooth"}))},ke=(I="law-article-jump")=>{let U=S.querySelector(`#${I}`),V=wl(U?.value);if(!V){q("\u8ACB\u8F38\u5165\u8981\u8DF3\u81F3\u7684\u689D\u865F\uFF0C\u4F8B\u5982 100 \u6216 \u7B2C100\u689D\u3002","warn"),U?.focus();return}let ie=[...S.querySelectorAll("[data-article-no]")].find(ye=>ye.dataset.articleNo===V);if(!ie){q(`\u627E\u4E0D\u5230\u7B2C ${V} \u689D\u3002`,"warn");return}ie.scrollIntoView({behavior:"instant",block:"center"}),ie.classList.add("is-jump-target"),window.setTimeout(()=>ie.classList.remove("is-jump-target"),2400)},k=async({lawKey:I,sourceType:U="",lawName:V="",versionId:ae=""})=>{let ie=B(o),ye=ie?ue(ie):null,Le=h==="schema"?p?.result:null;if(!ie||!ye?.result&&!Le||!I)return;let et=++l;Q={seq:et,lawKey:I,sourceType:U,lawName:V,versionId:ae?String(ae):"",page:1,detail:null,database:ie.id,returnScroll:window.scrollY},N=null,S.innerHTML=pm(V||I),S.scrollIntoView({behavior:"smooth",block:"start"});try{let Be=await H.lawDetail(I,U,Q.versionId);if(s||!Q||Q.seq!==et)return;Q.detail=Be,Q.page=1,S.innerHTML=bm(Be,{database:Q.database,lawPage:Q.page})}catch(Be){if(s||!Q||Q.seq!==et)return;S.innerHTML=mm(Be,V||I),q(Be.message||"\u7121\u6CD5\u53D6\u5F97\u6CD5\u898F\u5831\u8868\u3002","danger")}},A=async({jid:I})=>{let U=B(o),V=U?ue(U):null,ae=h==="schema"?p?.result:null;if(!U||!V?.result&&!ae||!I)return;let ie=++l;Q=null;let ye=U.id==="parquet"?"parquet":"postgres";N={seq:ie,jid:I,detail:null,database:U.id,source:ye,returnScroll:window.scrollY},S.innerHTML=vm(I),S.scrollIntoView({behavior:"smooth",block:"start"});try{let Le=await H.judgmentDetail(I,ye);if(s||!N||N.seq!==ie)return;N.detail=Le,S.innerHTML=wm(Le,{database:N.database})}catch(Le){if(s||!N||N.seq!==ie)return;S.innerHTML=hm(Le,I),q(Le.message||"\u7121\u6CD5\u53D6\u5F97\u5224\u6C7A\u539F\u6587\u3002","danger")}},E=(I,U)=>`${i}:${I.id}:${U}`,K=(I,U)=>(I.tables||[]).find(V=>V.id===U)?.label||U,pe=(I,U,{sort:V=null,columnFilters:ae={}}={})=>{let ie={column_filters:ae};return I.id==="postgres"?(ie.table=U,ie.schema_preview=!0):I.id==="parquet"&&i==="judgment"?(ie.table="judgment_documents",ie.columns=Hp):I.id==="parquet"&&(ie.dataset="all",ie.columns=Fp),V?.key&&(ie.sort=`${V.key}:${V.direction}`),ie},re=async(I,U,{sort:V=null,columnFilters:ae={},quiet:ie=!1}={})=>{if(!U)return;nt();let ye=E(I,U),Le=++m,et=!!(ie&&p?.result&&p.key===ye);b={tableId:U},p={key:ye,tableId:U,loading:!0,result:null,error:null,sort:V,columnFilters:ae},et?S.setAttribute("aria-busy","true"):(P.innerHTML=Gi(I,oe(i)?.label||i,U),S.innerHTML=pl(K(I,U)));try{let Be;if(I.id==="indexeddb"){let ze=mr(I,10);ze.values.store=U,ze.page=1,Be=await fl(I,ze)}else I.id==="qdrant"?Be={database:"qdrant",label:"Qdrant",status:"not_configured",message:"Qdrant collection \u9700\u8981\u8A9E\u610F\u67E5\u8A62\uFF1BSchema \u50C5\u63D0\u4F9B collection \u540D\u7A31\uFF0C\u4E0D\u5217\u51FA\u524D 10 \u7B46\u8CC7\u6599\u3002",table:U,columns:[],rows:[],total:0,page:1,page_size:10,duration_ms:0,summary:[],distribution:[],query_text:"",warnings:[],meta:{}}:(Be=await H.query({database:I.id,filters:pe(I,U,{sort:V,columnFilters:ae}),page:1,pageSize:10}),V?.key&&(Be.meta={...Be.meta||{},sort:V}));if(s||Le!==m)return;p={key:ye,tableId:U,loading:!1,result:Be,error:null,sort:V,columnFilters:ae},S.removeAttribute("aria-busy"),h==="schema"&&b?.tableId===U&&(P.innerHTML=Gi(I,oe(i)?.label||i,U),S.innerHTML=Qi(Be,K(I,U),{columnFilters:ae,searchEnabled:I.id==="postgres"||I.id==="parquet"}))}catch(Be){if(s||Le!==m)return;p={key:ye,tableId:U,loading:!1,result:null,error:Be,sort:V,columnFilters:ae},S.removeAttribute("aria-busy"),h==="schema"&&b?.tableId===U&&(S.innerHTML=ml(Be,K(I,U)))}},R=()=>{let I=B(o);if(!I)return null;if(h==="schema"&&p?.result)return{db:I,tableId:p.tableId,columnFilters:p.columnFilters||{},sort:p.sort||null,mode:"schema"};let U=I?ue(I):null,V=U?.result;return V&&(I.id==="postgres"||I.id==="parquet")?{db:I,tableId:V.table,columnFilters:U.columnFilters||{},sort:U.sort||null,mode:"query"}:null},F=(I,U,V)=>{if(!I)return;let ae=`${I.db.id}:${I.tableId}:${U}`,ie=G.get(ae);ie&&(window.clearTimeout(ie),G.delete(ae)),nt();let ye={...I.columnFilters||{}},Le=String(V||"").trim();if(Le?ye[U]=Le:delete ye[U],I.mode==="schema"){re(I.db,I.tableId,{sort:I.sort,columnFilters:ye,quiet:!0});return}let et=ue(I.db);et.columnFilters=ye,et.page=1,dt(1)},G=new Map,se=()=>{(!C||C.hidden)&&!y.length&&!_||(M+=1,y=[],_=null,L=-1,C&&(C.hidden=!0,C.innerHTML=""))},Y=(I,U)=>{let V=String(I||""),ae=V.toLocaleLowerCase(),ie=String(U||"").toLocaleLowerCase(),ye=new Array(V.length).fill(!1),Le=(st,ut)=>{for(let Ye=st;Ye<st+ut;Ye+=1)Ye>=0&&Ye<ye.length&&(ye[Ye]=!0)},et=ae.indexOf(ie);if(et>=0)for(;et>=0;)Le(et,ie.length),et=ae.indexOf(ie,et+ie.length);else{let st=[];for(let ut of ie.match(/[一-鿿]{2,}/g)||[])for(let Ye=0;Ye<ut.length-1;Ye+=1)st.push(ut.slice(Ye,Ye+2));st.push(...ie.match(/[a-z0-9]+/g)||[]);for(let ut of st){let Ye=ae.indexOf(ut);for(;Ye>=0;)Le(Ye,ut.length),Ye=ae.indexOf(ut,Ye+ut.length)}}let Be="",ze=0;for(;ze<V.length;)if(ye[ze]){let st=ze;for(;st<V.length&&ye[st];)st+=1;Be+=`<mark>${r(V.slice(ze,st))}</mark>`,ze=st}else{let st=ze;for(;st<V.length&&!ye[st];)st+=1;Be+=r(V.slice(ze,st)),ze=st}return Be||r(V)},W=(I,U)=>{if(!C)return;let V=I.getBoundingClientRect(),ae=Math.min(420,Math.max(220,V.width)),ie=Math.min(360,34+U*30),ye=V.bottom+4;ye+ie>window.innerHeight-8&&(ye=Math.max(8,V.top-ie-4));let Le=Math.min(window.innerWidth-ae-8,Math.max(8,V.left));C.style.width=`${ae}px`,C.style.left=`${Le}px`,C.style.top=`${ye}px`},ve=I=>{if(!C)return;let U=[...C.querySelectorAll(".schema-suggest-item")];U.length&&(L=Math.max(0,Math.min(U.length-1,I)),U.forEach((V,ae)=>{V.classList.toggle("is-active",ae===L)}),U[L].scrollIntoView({block:"nearest"}))},ge=I=>{let U=y[I],V=_;!U||!V||(se(),F(V,V.column,U))},Ve=async(I,U,V,ae)=>{if(!I||!V.trim()){se();return}let ie=++M;_={...I,column:U,input:ae},L=-1;try{let ye=await H.schemaSuggest({database:I.db.id,table:I.tableId,column:U,query:V,limit:1e3});if(ie!==M||document.activeElement!==ae||!C)return;let Le=Array.isArray(ye.values)?ye.values:[];if(y=Le,!Le.length){se();return}let et=Number(ye.total)>Le.length?`\u5171 ${d(ye.total)} \u500B\u7B26\u5408\uFF0C\u986F\u793A\u524D ${d(Le.length)} \u500B`:`\u5171 ${d(ye.total)} \u500B\u7B26\u5408`;C.innerHTML=`<div class="schema-suggest-head">${r(et)}</div>${Le.map((Be,ze)=>`<button class="schema-suggest-item" type="button"
            data-schema-suggest-index="${ze}"
            title="${r(Be)}">${Y(Be,V)}</button>`).join("")}`,W(ae,Le.length),C.hidden=!1}catch{se()}},nt=()=>{let I=document.activeElement;I instanceof HTMLElement&&I.matches("[data-schema-search]")&&I.blur(),se()},tt=(I,{resetReport:U=!1}={})=>{nt();let V=ue(I);if(ce.innerHTML=Jp(le(),I.id),h==="schema")ee.hidden=!0,ee.innerHTML="",P.hidden=!1,P.innerHTML=`<div class="schema-category-switch" role="tablist" aria-label="Schema \u985E\u5225">
        ${["law","judgment"].map(ae=>{let ie=n.find(ye=>ye.id===ae);return ie?`<button class="chip${i===ae?" is-active":""}" type="button" role="tab" aria-selected="${i===ae}" data-action="schema-category" data-category="${ae}">${r(ie.label)}</button>`:""}).join("")}
      </div>${Gi(I,oe(i)?.label||i,b?.tableId||"")}`;else{P.hidden=!0,P.innerHTML="",ee.hidden=!1;let ae=Vp(i,I,V),ie=ul(I,V);ee.innerHTML=`${Qp(I)}${ae?`${ae}<details class="data-advanced"><summary>\u9032\u968E metadata \u689D\u4EF6</summary>${ie}</details>`:ie}<div class="sidebar-note">${Wp(I)}</div>`}if(Ie(),h==="schema"){let ae=b?E(I,b.tableId):"";if(p&&p.key===ae){let ie=K(I,p.tableId);p.loading?S.innerHTML=pl(ie):p.error?S.innerHTML=ml(p.error,ie):S.innerHTML=Qi(p.result,ie,{columnFilters:p.columnFilters||{},searchEnabled:I.id==="postgres"||I.id==="parquet"})}else S.innerHTML=im(I);return}U?Ne(I):V.result?S.innerHTML=fr(V.result):Ne(I)},yt=(I,{persist:U=!0,resetReport:V=!1}={})=>{let ae=le(),ie=ae.find(Le=>Le.id===I)||ae[0];if(!ie)return;Q=null,N=null,b=null,p=null,m+=1,o=ie.id;let ye=be(i,ie.id);c[ye]||(c[ye]=mr(ie,u)),tt(ie,{resetReport:V}),U&&(Ee(`data.last_database.${i}`,ie.id),Ee("data.last_category",i))},he=(I,{persist:U=!0,resetReport:V=!0,databaseId:ae=null}={})=>{let ie=oe(I)||n[0];if(!ie)return;i=ie.id,Q=null,N=null;let ye=ie.databases||[],Le=ae&&ye.find(et=>et.id===ae)||ye.find(et=>et.id===o)||ye[0];if(o=Le?.id||null,!Le){ce.innerHTML=`<div class="sidebar-notice">${Fe({tone:"warn",title:"\u6C92\u6709\u53EF\u7528\u7684\u8CC7\u6599\u4F86\u6E90",text:"\u9019\u500B\u985E\u5225\u76EE\u524D\u6C92\u6709\u8CC7\u6599\u5EAB\u9078\u9805\u3002"})}</div>`,ee.innerHTML="",Ie();return}yt(Le.id,{persist:!1,resetReport:V}),Lt("data",h==="schema"?"schema":ie.id),U&&(Ee("data.last_category",ie.id),Ee(`data.last_database.${ie.id}`,Le.id))},We=I=>{let U=Hi.includes(I)?I:"law";if(v=U,Lt("data",U),!n.length)return;let V=B(o);if(U==="schema"){if(h!=="schema"){if(V){let ye=ue(V),Le=ee.querySelector("#data-filter-form");Le&&(ye.values=gr(Le,V,ye))}h="schema",V&&tt(V)}return}h==="schema"&&(h="query"),i!==U?he(U,{databaseId:o,resetReport:!1}):V&&tt(V);let ae=B(o),ie=ae?ue(ae):null;ae&&ie&&!ie.result&&(ae.id==="postgres"||ae.id==="parquet")&&dt(1)},lt=I=>{I.detail?.route==="data"&&We(I.detail.tab||"law")};window.addEventListener("judgment:subnav",lt);let it=I=>{let U=ue(I),V=ee.querySelector("#data-filter-form");V&&(U.values=gr(V,I,U))},dt=async(I=null,{quiet:U=!1}={})=>{let V=B(o);if(!V)return;nt();let ae=ue(V);it(V),I!==null&&(ae.page=I),(!Number.isFinite(ae.page)||ae.page<1)&&(ae.page=1);let ie=++l;Q=null,N=null;let ye=S.querySelector(".report-card"),Le=document.activeElement?.matches?.("[data-page-size]")?document.activeElement.value:null;!!ye?S.setAttribute("aria-busy","true"):(S.removeAttribute("aria-busy"),S.innerHTML=fn(V));let Be=ee.querySelector("#run-query");U||qe(Be,!0,"\u67E5\u8A62\u4E2D\u2026");try{let ze;if(V.id==="indexeddb"?ze=await fl(V,ae):ze=await H.query({database:V.id,filters:Ui(V,ae),page:ae.page,pageSize:ae.pageSize}),s||ie!==l)return;if(ze.meta={...ze.meta||{},column_filters:ae.columnFilters||{},searchable:V.id==="postgres"||V.id==="parquet",sort:ae.sort||ze.meta?.sort||null},ae.result=ze,ae.page=Number(ze.page)||ae.page,ae.pageSize=Number(ze.page_size)||ae.pageSize,S.removeAttribute("aria-busy"),S.innerHTML=fr(ze),Le!==null){let ut=S.querySelector("[data-page-size]");ut&&(ut.value=String(ae.pageSize),ut.focus({preventScroll:!0}))}let st=oe(i)?.label||i;await pn({kind:"data",title:`${st} \xB7 ${V.label} \xB7 ${ze.table||ze.label||"query"}`,detail:`${d(ze.total)} \u7B46 \xB7 ${Me(ze.duration_ms)}`,payload:{category:i,database:V.id,filters:Ui(V,ae),page:ae.page,page_size:ae.pageSize}}),Ee("data.last_query",{category:i,database:V.id,filters:Ui(V,ae),page:ae.page,page_size:ae.pageSize,at:new Date().toISOString()})}catch(ze){if(s||ie!==l)return;S.removeAttribute("aria-busy"),S.innerHTML=vr(ze,V),q(ze.message||"\u67E5\u8A62\u5931\u6557\u3002","danger")}finally{!s&&ie===l&&qe(Be,!1)}},$e=(I,U)=>{let V=I?.querySelector("[data-data-fuzzy-results]");V&&(V.innerHTML=U.length?U.map(ae=>`<button class="data-fuzzy-option" type="button" role="option" data-action="select-fuzzy-term" data-term="${r(ae.value)}"><span>${r(ae.label||ae.value)}</span><small>${r(ae.meta||"")}</small></button>`).join(""):'<div class="data-fuzzy-empty">\u6C92\u6709\u76F8\u8FD1\u7D50\u679C\uFF1B\u6309 Enter \u53EF\u76F4\u63A5\u52A0\u5165\u76EE\u524D\u8F38\u5165\u7684\u95DC\u9375\u5B57\u3002</div>')},Te=async(I,U="")=>{if(!I)return;let V=B(o),ae=V?ue(V):null;if(!ae)return;let ie=I.dataset.fuzzyKind||i,ye=I.querySelector("[data-data-fuzzy-results]"),Le=++w;ye&&(ye.innerHTML='<div class="data-fuzzy-loading"><span class="spinner"></span><span>\u641C\u5C0B\u76F8\u8FD1\u7D50\u679C\u2026</span></div>');try{let et=await H.dataSuggest({kind:ie,query:U,limit:12});if(Le!==w)return;let Be=(et.suggestions||[]).filter(ze=>!ae.fuzzyTerms.includes(ze.value));$e(I,Be)}catch(et){if(Le!==w)return;ye&&(ye.innerHTML=`<div class="data-fuzzy-empty">${r(et.message||"\u641C\u5C0B\u5931\u6557\u3002")}</div>`)}},Ge=(I,{focus:U=!1}={})=>{if(!I)return;let V=I.querySelector("[data-data-fuzzy-popover]"),ae=I.querySelector("[data-data-fuzzy-search]");!V||!ae||(V.hidden&&(V.hidden=!1,ae.value="",Te(I,"")),U&&(ae.focus(),ae.select()))},He=I=>{D&&(window.clearTimeout(D),D=null);let U=I?.querySelector("[data-data-fuzzy-popover]");U&&(U.hidden=!0)},Ut=async I=>{let U=B(o);if(!U)return;let V=ue(U),ae=String(I||"").trim();!ae||V.fuzzyTerms.includes(ae)||(V.fuzzyTerms=[...V.fuzzyTerms,ae],He(ee.querySelector("[data-data-fuzzy]")),tt(U),await dt(1))},wt=async I=>{let U=B(o);if(!U)return;let V=ue(U),ae=String(I||"").trim();V.fuzzyTerms=V.fuzzyTerms.filter(ie=>ie!==ae),tt(U),await dt(1)},kt=async()=>{O.disabled=!0,qe(O,!0,"\u6574\u7406\u4E2D\u2026");try{let I=Os("judgment.catalog.v1",6e5),[U,V,ae,ie,ye]=await Promise.all([I?Promise.resolve(I):H.catalog(),sa("data.last_category","law"),sa("data.last_database.law","postgres"),sa("data.last_database.judgment","postgres"),sa("data.page_size",25)]);if(s)return;I||Ts("judgment.catalog.v1",U),a=U,z&&(z.innerHTML=Cs(a.judgment_stats)),n=Array.isArray(a.categories)?a.categories:[],u=bl.includes(Number(ye))?Number(ye):25;for(let Ye of n)for(let Ma of Ye.databases||[]){let oa=be(Ye.id,Ma.id);c[oa]||(c[oa]=mr(Ma,u))}let Le=Hi.includes(v)?v:"",et=Le==="judgment"?"judgment":Le==="law"?"law":V,Be=n.find(Ye=>Ye.id===et)||n[0];if(!Be){ce.innerHTML=`<div class="sidebar-notice">${Fe({tone:"danger",title:"\u6C92\u6709\u53EF\u7528\u7684\u5206\u985E",text:"Catalog \u6C92\u6709\u56DE\u50B3\u6CD5\u898F\u547D\u4EE4\u6216\u5224\u6C7A\u5206\u985E\u3002"})}</div>`;return}h=Le==="schema"?"schema":"query",v=Le==="schema"?"schema":Be.id;let ze=Be.id==="judgment"?ie:ae;if(i=Be.id,o=null,he(Be.id,{persist:!1,resetReport:!0,databaseId:ze}),s)return;let st=B(o),ut=st?ue(st):null;st&&ut&&h==="query"&&!ut.result&&(st.id==="postgres"||st.id==="parquet")&&dt(1),q("\u8CC7\u6599\u5EAB catalog \u5DF2\u66F4\u65B0\u3002","ok",2200)}catch(I){if(s)return;a=null,n=[],z&&(z.innerHTML=Cs(null)),Ie(),ce.innerHTML=`<div class="sidebar-notice">${Fe({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 catalog",text:r(I.message||"\u8ACB\u78BA\u8A8D API \u662F\u5426\u555F\u52D5\u3002")})}
      <button class="btn btn-secondary btn-sm" type="button" id="catalog-retry" style="margin-top:10px">
        ${g("refresh",14)}<span>\u91CD\u8A66</span>
      </button></div>`,S.innerHTML=`<div class="report-empty">${pt({iconName:"server",title:"API \u76EE\u524D\u7121\u6CD5\u9023\u7DDA",text:"\u67E5\u8A62\u5831\u8868\u9700\u8981 FastAPI \u63D0\u4F9B catalog \u8207\u8CC7\u6599\u67E5\u8A62 API\u3002\u8ACB\u78BA\u8A8D judgment-web \u5DF2\u555F\u52D5\u3002"})}</div>`}finally{s||(O.disabled=!1,qe(O,!1))}};ne.addEventListener("change",I=>{let U=I.target;if(U.name==="category"){he(U.value);return}if(U.name==="database"){yt(U.value);let ye=B(o),Le=ye?ue(ye):null;ye&&Le&&!Le.result&&h==="query"&&(ye.id==="postgres"||ye.id==="parquet")&&dt(1);return}let V=B(o);if(!V)return;let ae=ue(V),ie=ee.querySelector("#data-filter-form");!ie||!U.name||(ae.values=gr(ie,V,ae),ae.page=1,U.name==="table"&&(Q=null,N=null,ae.sort=null,ae.columnFilters={},ae.result=null,ee.innerHTML=ul(V,ae),Ne(V)))}),ne.addEventListener("input",I=>{let U=I.target.closest("[data-data-fuzzy-search]");if(U){let ye=U.closest("[data-data-fuzzy]");D&&window.clearTimeout(D),D=window.setTimeout(()=>{Te(ye,U.value)},160);return}let V=B(o);if(!V)return;let ae=ee.querySelector("#data-filter-form");if(!ae||!I.target.name||I.target.name==="table")return;let ie=ue(V);ie.values=gr(ae,V,ie)}),ne.addEventListener("keydown",I=>{let U=I.target.closest("[data-data-fuzzy-search]");if(!U)return;let V=U.closest("[data-data-fuzzy]");if(I.key==="Escape")I.preventDefault(),He(V),U.blur();else if(I.key==="Enter"){I.preventDefault();let ae=V?.querySelector("[data-action='select-fuzzy-term']");ae?ae.click():Ut(U.value)}else I.key==="ArrowDown"&&(I.preventDefault(),V?.querySelector("[data-action='select-fuzzy-term']")?.focus())}),ne.addEventListener("mouseover",I=>{let U=I.target.closest("[data-action='open-fuzzy']");U&&Ge(U.closest("[data-data-fuzzy]"))}),ne.addEventListener("mouseout",I=>{let U=I.target.closest("[data-data-fuzzy]");U&&(I.relatedTarget&&U.contains(I.relatedTarget)||He(U))}),ne.addEventListener("submit",I=>{I.target.id==="data-filter-form"&&(I.preventDefault(),dt(1))}),ne.addEventListener("click",async I=>{let U=ee.querySelector("[data-data-fuzzy] [data-data-fuzzy-popover]:not([hidden])")?.closest("[data-data-fuzzy]");U&&!I.target.closest("[data-data-fuzzy]")&&He(U);let V=I.target.closest("[data-action]"),ae=V?.dataset.action;if(ae==="open-fuzzy"){Ge(V.closest("[data-data-fuzzy]"),{focus:!0});return}if(ae==="select-fuzzy-term"){await Ut(V.dataset.term);return}if(ae==="remove-fuzzy-term"){await wt(V.dataset.term);return}if(ae==="schema-category"){h="schema",he(V.dataset.category||"law",{resetReport:!0});return}if(ae==="select-schema-table"){let ie=B(o);if(!ie)return;re(ie,V.dataset.tableId||"");return}if(ae==="reset"){let ie=B(o);if(!ie)return;Q=null,N=null;let ye=ue(ie);c[be(i,ie.id)]=mr(ie,ye.pageSize),tt(ie),Ne(ie),q("\u5DF2\u91CD\u8A2D\u9019\u500B\u8CC7\u6599\u5EAB\u7684\u67E5\u8A62\u689D\u4EF6\u3002","info",2400);return}I.target.closest("#catalog-retry")&&kt()}),S.addEventListener("input",I=>{let U=I.target.closest("[data-schema-search]");if(!U)return;let V=R();if(!V)return;let ae=U.dataset.schemaSearch||"",ie=U.value,ye=`${V.mode}:${V.db.id}:${V.tableId}:${ae}`,Le=G.get(ye);if(Le&&window.clearTimeout(Le),!ie.trim()){G.delete(ye),se(),F(V,ae,"");return}let et=window.setTimeout(()=>{G.delete(ye),Ve(V,ae,ie,U)},250);G.set(ye,et)}),S.addEventListener("keydown",I=>{let U=I.target.closest("[data-schema-search]");if(!U)return;let V=R();if(V){if(I.key==="Escape"){se();return}if(I.key==="ArrowDown"||I.key==="ArrowUp"){if(!C||C.hidden)return;I.preventDefault();let ae=I.key==="ArrowDown"?1:-1;ve(L<0?ae>0?0:y.length-1:L+ae);return}if(I.key==="Enter"){if(I.preventDefault(),C&&!C.hidden&&L>=0){ge(L);return}F(V,U.dataset.schemaSearch||"",U.value)}}}),C?.addEventListener("mousedown",I=>{I.preventDefault()}),C?.addEventListener("click",I=>{let U=I.target.closest("[data-schema-suggest-index]");U&&ge(Number(U.dataset.schemaSuggestIndex))});let St=I=>{I.target.closest("[data-schema-search]")||C?.contains(I.target)||se()};return document.addEventListener("click",St),window.addEventListener("scroll",se,{capture:!0,passive:!0}),window.addEventListener("resize",se),S.addEventListener("keydown",I=>{I.target.matches(".law-jump-input")&&I.key==="Enter"&&(I.preventDefault(),ke(I.target.id))}),S.addEventListener("click",async I=>{let U=I.target.closest("[data-action]");if(!U)return;let V=U.dataset.action,ae=B(o),ie=ae?ue(ae):null,ye=ie?.result;if(V==="back-to-results"){Ue();return}if(V==="open-law"){k({lawKey:U.dataset.lawKey||"",sourceType:U.dataset.lawSource||"",lawName:U.dataset.lawName||""});return}if(V==="open-judgment"){A({jid:U.dataset.jid||""});return}if(V==="jump-article"){ke(U.dataset.jumpInput||"law-article-jump");return}if(V==="sort-column"){let Le=U.dataset.sortKey||"";if(!Le||!ae)return;if(h==="schema"&&p?.result){let ze=p.sort,st=Le==="jdate"||Le==="law_modified_date"||Le==="article_count"||Le==="citation_count"||Le==="full_text_length"||Le==="created_at"||Le==="updated_at",ut=ze?.key===Le?ze.direction==="asc"?"desc":"asc":st?"desc":"asc";re(ae,p.tableId,{sort:{key:Le,direction:ut},columnFilters:p.columnFilters||{},quiet:!0});return}if(!ie)return;let et=ie.sort,Be=et?.key===Le?et.direction==="asc"?"desc":"asc":Le==="jdate"?"desc":"asc";ie.sort={key:Le,direction:Be},dt(1,{quiet:!0});return}if(V==="retry"){dt(ie?.page||1);return}if(ye){if(V==="prev-page"){dt(Math.max(1,Number(ye.page)-1),{quiet:!0});return}if(V==="next-page"){let Le=Math.max(1,Math.ceil(Number(ye.total)/Number(ye.page_size)));dt(Math.min(Le,Number(ye.page)+1),{quiet:!0});return}if(V==="copy-query"){let Le=await Ws(ye.query_text||"");q(Le?"\u67E5\u8A62\u8A9E\u53E5\u5DF2\u8907\u88FD\u3002":"\u7121\u6CD5\u8907\u88FD\u67E5\u8A62\u8A9E\u53E5\u3002",Le?"ok":"warn");return}if(V==="export-json"){let Le=`${ye.database}-${ye.table||"query"}-page-${ye.page}.json`;Vt(Le,JSON.stringify($r(ye),null,2),"application/json;charset=utf-8"),q(`\u5DF2\u532F\u51FA ${Le}`,"ok");return}if(V==="export-csv"){let Le=`${ye.database}-${ye.table||"query"}-page-${ye.page}.csv`;Vt(Le,hr(ye),"text/csv;charset=utf-8"),q(`\u5DF2\u532F\u51FA ${Le}`,"ok")}}}),S.addEventListener("change",I=>{let U=I.target.closest("[data-action='select-law-version']");if(U&&Q){k({lawKey:Q.lawKey,sourceType:Q.sourceType,lawName:Q.lawName,versionId:U.value});return}if(!I.target.matches("[data-page-size]"))return;let V=B(o);if(!V)return;let ae=ue(V);ae.pageSize=Number(I.target.value)||25,ae.page=1,Ee("data.page_size",ae.pageSize),dt(1,{quiet:!0})}),O.addEventListener("click",()=>{kt()}),await kt(),t&&typeof t.setTitle=="function"&&t.setTitle(Jt),()=>{s=!0,window.removeEventListener("judgment:subnav",lt),D&&window.clearTimeout(D);for(let I of G.values())window.clearTimeout(I);G.clear(),se(),document.removeEventListener("click",St),window.removeEventListener("scroll",se,{capture:!0}),window.removeEventListener("resize",se)}}var _l=["overview","pipeline","index-pipeline","benchmark"],Tl=[10,25,50,100],Sm=[{value:"started_at:desc",label:"Timestamp \u65B0 \u2192 \u820A"},{value:"started_at:asc",label:"Timestamp \u820A \u2192 \u65B0"},{value:"duration_ms:desc",label:"\u8017\u6642\u591A \u2192 \u5C11"},{value:"duration_ms:asc",label:"\u8017\u6642\u5C11 \u2192 \u591A"}];function Yi(){return{process:"",module:"",status:"",method:"",model:"",keyword:"",from_date:"",to_date:"",min_duration:"",sort:"started_at:desc"}}function xm(e,t=e){return`<option value="${r(e)}">${r(t)}</option>`}function bn(e,t,s,a,n=""){return`<div class="field">
    <label class="field-label" for="performance-${e}">
      <span>${r(t)}</span>
      <span class="field-tag">${r(e)}</span>
    </label>
    <select class="select" id="performance-${e}" name="${r(e)}">
      ${xm("","\u5168\u90E8")}
      ${s.map(i=>`<option value="${r(i)}" ${String(i)===String(a)?"selected":""}>${r(i)}</option>`).join("")}
    </select>
    ${n?`<span class="field-help">${r(n)}</span>`:""}
  </div>`}function Am(e,t){let s=Sm.map(a=>`<option value="${a.value}" ${a.value===t.sort?"selected":""}>${a.label}</option>`).join("");return`
    ${bn("process","\u7A0B\u5E8F",e.processes||[],t.process)}
    ${bn("module","\u6A21\u7D44",e.modules||[],t.module)}
    ${bn("model","\u6A21\u578B",e.models||[],t.model)}
    ${bn("status","\u72C0\u614B",e.statuses||[],t.status)}
    ${bn("method","\u65B9\u6CD5",e.methods||[],t.method)}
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
      <select class="select" id="performance-sort" name="sort">${s}</select>
    </div>`}function kl(){let e=document.getElementById("performance-filter-form");if(!e)return Yi();let t=new FormData(e);return{process:String(t.get("process")||""),module:String(t.get("module")||""),status:String(t.get("status")||""),method:String(t.get("method")||""),model:String(t.get("model")||""),keyword:String(t.get("keyword")||"").trim(),from_date:String(t.get("from_date")||""),to_date:String(t.get("to_date")||""),min_duration:String(t.get("min_duration")||""),sort:String(t.get("sort")||"started_at:desc")}}function Sl(e){if(e==null)return"null";if(typeof e=="object")try{let t=JSON.stringify(e);return t.length>160?`${t.slice(0,157)}\u2026`:t}catch{return String(e)}return String(e)}function xl(e){if(!e)return"";let t=new Date(e);if(Number.isNaN(t.getTime()))return"";let s=String(t.getHours()).padStart(2,"0"),a=String(t.getMinutes()).padStart(2,"0"),n=String(t.getSeconds()).padStart(2,"0"),i=String(t.getMilliseconds()).padStart(3,"0");return`${s}:${a}:${n}.${i}`}function qm(e,t){if(!e)return"";let s=new Date(e);return Number.isNaN(s.getTime())?"":new Date(s.getTime()+Math.max(0,Number(t)||0)).toISOString()}var Lm=[{key:"parsing",label:"Parsing",hint:"\u8F38\u5165\u9577\u5EA6\u3001\u89E3\u6790\u6642\u9593",names:["rag.parse_question"],color:"#64748b"},{key:"embedding",label:"Embedding",hint:"Model\u3001Token\u3001Batch\u3001\u8017\u6642",names:["rag.embed_query"],color:"#3984c6"},{key:"qdrant",label:"Qdrant Search",hint:"Collection\u3001Filter\u3001Top K\u3001\u8017\u6642",names:["rag.qdrant_search"],color:"#d97706"},{key:"reranker",label:"Reranker",hint:"Model\u3001\u5019\u9078\u7B46\u6578\u3001\u8017\u6642",names:["rag.rerank"],color:"#8b5cf6"},{key:"context",label:"Context",hint:"Chunk \u6578\u3001Token \u6578\u3001\u8017\u6642",names:["rag.context"],fallbackNames:["rag.fetch_documents","rag.build_citations"],color:"#64748b"},{key:"llm",label:"LLM",hint:"Model\u3001Input/Output Token\u3001TTFT\u3001\u8017\u6642",names:["rag.llm_request"],color:"#16a34a"}],Mm=[{key:"parsing",label:"Parsing",hint:"\u8F38\u5165\u9577\u5EA6\u3001\u89E3\u6790\u6642\u9593",names:["rag.parse_question"],color:"#64748b"},{key:"law_retrieval",label:"\u6CD5\u898F\u6AA2\u7D22\u8207\u7D71\u8A08",hint:"\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u3001\u5224\u6C7A\u5F15\u7528\u7D71\u8A08",names:["rag.law_retrieval","rag.law_stats"],color:"#0ea5e9"},{key:"law_content",label:"\u6CD5\u689D\u8F09\u5165",hint:"Parquet \u689D\u6587\u8F09\u5165",names:["rag.law_content"],color:"#64748b"}],wr={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"};function El(e){let t=e?.metadata?.rag_response||{},s=String(t.status||e?.metadata?.rag_status||e?.status||"");return s==="operational"||s==="success"?{label:"Completed",tone:"ok"}:s==="retrieval_only"?{label:"Abstain",tone:"warn"}:s==="preview"?{label:"Preview",tone:"info"}:s==="failed"||s==="error"?{label:"Failed",tone:"danger"}:{label:s||"Unknown",tone:"idle"}}function Xi(e){let t=Math.max(0,Number(e?.offset_ms)||0),s=Math.max(0,Number(e?.duration_ms)||0),a=Math.max(t,Number(e?.end_offset_ms)||t+s);return{...e,offset:t,end:a,duration:Math.max(s,a-t)}}function jl(e,t=0){let s=Array.isArray(e?.segments)?[...e.segments].sort((m,y)=>Number(m.offset_ms||0)-Number(y.offset_ms||0)):[],a=Math.max(Number(e?.total_ms)||0,Number(t)||0,...s.map(m=>Xi(m).end),1),n=String(e?.metadata?.rag_response?.answer_source||""),i=n==="structured"&&s.some(m=>m.name==="rag.law_retrieval"),c=(i?Mm:Lm).map(m=>{let y=s.filter(w=>m.names.includes(w.name));!y.length&&m.fallbackNames&&(y=s.filter(w=>m.fallbackNames.includes(w.name)));let _=y.map(Xi),L=_.length?Math.min(..._.map(w=>w.offset)):null,M=_.length?Math.max(..._.map(w=>w.end)):null;return{...m,spans:_,start:L,end:M,duration:L===null?null:M-L}});for(let m of c){if(m.key!=="embedding"&&m.key!=="llm")continue;let y=[];for(let M of m.spans){let w=M.metadata||{},D=Number(w.load_duration_ms),Q=Number.isFinite(D)&&D>0?D:0,N=Math.max(0,Number(M.duration)||0);y.push({...M,offset:M.offset,end:M.offset+Q,duration:Q,metadata:{...w,source_stage:m.label,model_load_ms:Q,request_duration_ms:N,warm_duration_ms:Math.max(0,N-Q),cold_start:Q>=100},params:{...M.params||{},source_stage:m.label}})}if(!y.length)continue;let _=y.reduce((M,w)=>M+w.duration,0),L=m.spans.reduce((M,w)=>M+Math.max(0,Number(w.duration)||0),0);m.loadInfo={spans:y,total:_,requestTotal:L,ratio:L>0?Math.min(1,Math.max(0,_/L)):0}}let l=[...c],u=Math.max(0,...l.flatMap(m=>m.spans.map(y=>y.end))),v=e?.metadata?.rag_response||{},h=El(e),b=Math.min(a,u);l.push({key:"response",label:"Response",hint:"\u7E3D\u8017\u6642\u3001\u5F15\u7528\u6578\u3001\u6210\u529F\u6216 Abstain",color:"#0f766e",spans:[{offset:b,end:a,duration:Math.max(0,a-b),status:h.tone==="danger"?"error":"ok",metadata:v,params:{},started_at:e?.started_at,finished_at:e?.finished_at}],start:b,end:a,duration:Math.max(0,a-b),responseMetadata:v});let p=Array.isArray(e?.decisions)?[...e.decisions].sort((m,y)=>Number(m.offset_ms||0)-Number(y.offset_ms||0)):[];for(let m of p){let y=m.stage==="routing"?"parsing":String(m.stage||""),_=l.find(L=>L.key===y)||l[l.length-1];_&&(Array.isArray(_.decisions)||(_.decisions=[]),_.decisions.push(m))}return Tm(l,a),{total:a,stages:l,decisions:p,decisionCount:p.length,response:v,traceStatus:h,requestId:e?.request_id||"",startedAt:e?.started_at,finishedAt:e?.finished_at,client:e?.client||{},models:Array.isArray(e?.summary?.models)?e.summary.models:[],hasLoad:l.some(m=>!!m.loadInfo),answerSource:n,structuredLaw:i}}function Tm(e,t){let s=e.reduce((i,o)=>i+Math.max(0,Number(o.duration)||0),0),a=s>0?t/s:1,n=0;for(let i of e){let o=Math.max(0,Number(i.duration)||0)*a;i.displayStart=n,i.displayDuration=o,i.displayEnd=n+o;let c=i.spans[0]||null,l=[],u=!1;if(c){let h=Math.max(0,Number(c.duration)||0),b=i.loadInfo?Math.max(0,Number(i.loadInfo.total)||0):0;if(i.loadInfo&&b>0&&i.spans.length===1&&h>0){let p=Math.min(c.end,c.offset+b),m=Math.max(0,p-c.offset),y=Math.max(0,c.end-p);if(m>0&&y>0){let _=qm(c.started_at,m),L={...c,offset:c.offset,end:p,duration:m,finished_at:_,metadata:{...c.metadata||{},source_stage:i.label,model_load_ms:m,request_duration_ms:h,warm_duration_ms:Math.max(0,h-m),cold_start:m>=100},params:{...c.params||{},source_stage:i.label}},M={...c,offset:p,end:c.end,duration:y,started_at:_,finished_at:c.finished_at};l.push({kind:"load",label:"Model Load",span:L,duration:m}),l.push({kind:"stage",label:`${i.label} \u63A8\u8AD6`,span:M,duration:y}),u=!0}}u||l.push({kind:"stage",label:i.label,span:c,duration:h})}i.detailSegments=l;let v=[];if(c&&o>0)if(u){let[h,b]=l,p=h.duration+b.duration,m=p>0?o*(h.duration/p):0,y={...i,key:"model_load",label:`Model Load \xB7 ${i.label}`,spans:[h.span],duration:h.duration},_={...i,label:`${i.label} \u63A8\u8AD6`,spans:[b.span],duration:b.duration};v.push({offset:n,duration:m,color:"#0ea5e9",kind:"load",tip:yr(y,h.span)}),v.push({offset:n+m,duration:Math.max(0,o-m),color:i.color,kind:"stage",tip:yr(_,b.span,{includeLoad:!1})})}else v.push({offset:n,duration:o,color:i.color,kind:"stage",tip:yr(i,c)});i.displaySegments=v,n+=o}}function Zi(e,{includeLoad:t=!0}={}){let s=[],a=(v,h)=>{h==null||h===""||s.push([v,String(h)])},n=e.spans[0]||null;if(!n)return a("\u72C0\u614B","\u6B64\u7D00\u9304\u6C92\u6709\u9019\u500B span"),s;let i=n.params||{},o=n.metadata||{},c=Nl(n),l=eo(n),u=(v,h)=>{let b=Number(v?.load_duration_ms);if(!Number.isFinite(b))return;let p=Math.max(0,b);a("Model Load",Me(p)),a("\u51B7\u555F\u52D5",p>=100?"\u662F":"\u5426\uFF08\u71B1\u555F\u52D5\uFF09");let m=Math.max(0,Number(h)||0);if(m>0){let y=Math.max(0,m-p);a("\u6263\u9664\u8F09\u5165\u5F8C",Me(y)),a("\u8F09\u5165\u5360\u6BD4",`${(p/m*100).toFixed(p/m>=.1?0:1)}%`)}};if(e.key==="response")return a("Trace \u72C0\u614B",e.responseMetadata.status||"\u2014"),a("Answer source",e.responseMetadata.answer_source||"\u2014"),a("Abstain",e.responseMetadata.abstain?"\u662F":"\u5426"),a("\u5F15\u7528\u7E3D\u6578",e.responseMetadata.citation_count??"\u2014"),a("\u5224\u6C7A\uFF0F\u6CD5\u898F\u5F15\u7528",`${e.responseMetadata.judgment_citations??"\u2014"} / ${e.responseMetadata.law_citations??"\u2014"}`),a("\u7E3D\u8017\u6642",Me(e.duration)),s;if(a("\u958B\u59CB",`${xl(n.started_at)||"\u2014"} \xB7 +${n.offset.toFixed(1)} ms`),a("\u7D50\u675F",`${xl(n.finished_at)||"\u2014"} \xB7 +${n.end.toFixed(1)} ms`),a("\u8017\u6642",Me(n.duration)),e.key==="parsing")a("\u8F38\u5165\u9577\u5EA6",o.input_length??i.input_length),a("\u6B63\u898F\u5316\u9577\u5EA6",o.normalized_length??i.normalized_length),a("\u79FB\u9664\u7A7A\u767D",o.trimmed_chars);else if(e.key==="embedding")a("Model",l||o.model||i.model),a("\u4E3B\u6A5F",c),a("Endpoint",o.active_base_url||o.base_url),a("Input tokens",o.prompt_eval_count),a("Batch",o.batch),a("\u5411\u91CF\u7DAD\u5EA6",o.dimensions),a("Fallback",o.fallback_used?"\u662F":"\u5426"),t&&u(o,n.duration);else if(e.key==="qdrant")a("Collection",o.collection||i.collection),o.filter&&a("Filter",Sl(o.filter)),a("Top K",o.top_k??i.limit),a("Hits",o.hits),a("Unique judgments",o.unique_judgments),a("Top score",o.top_score);else if(e.key==="reranker")a("Model",l||o.model||i.model),a("\u4E3B\u6A5F",c),a("Endpoint",o.base_url||i.url),a("Rerank \u72C0\u614B",o.status),a("Fallback",o.fallback_used?"\u662F":"\u5426"),a("\u5019\u9078\u7B46\u6578",o.candidates),a("\u9078\u7528\u7B46\u6578",o.selected),a("Top score",o.top_score),Array.isArray(o.errors)&&o.errors.length&&a("\u932F\u8AA4",o.errors.join(" \xB7 "));else if(e.key==="context")a("Chunks",o.chunks),a("\u5224\u6C7A chunks",o.judgment_chunks),a("\u6CD5\u898F chunks",o.law_chunks),a("Token \u4F30\u7B97",o.token_estimate),a("Context \u5B57\u5143",o.context_chars),a("\u6587\u4EF6\u6578",o.documents);else if(e.key==="llm")a("Model",l||o.model||i.model),a("\u4E3B\u6A5F",c),a("Endpoint",o.base_url||i.url),a("Input tokens",o.input_tokens),a("Output tokens",o.output_tokens),a("TTFT",o.ttft_ms===null||o.ttft_ms===void 0?"\u2014":Me(o.ttft_ms)),a("API \u7E3D\u8017\u6642",o.total_duration_ms===null||o.total_duration_ms===void 0?"\u2014":Me(o.total_duration_ms)),t&&u(o,n.duration),a("Strict retry",o.strict?"\u662F":"\u5426");else if(e.key==="model_load"){if(a("Model",l||o.model||i.model),a("\u4E3B\u6A5F",c),a("\u4F86\u6E90\u968E\u6BB5",o.source_stage),a("\u51B7\u555F\u52D5",o.cold_start?"\u662F":"\u5426\uFF08\u71B1\u555F\u52D5\uFF09"),a("\u6A21\u578B\u547C\u53EB\u7E3D\u8017\u6642",o.request_duration_ms===null||o.request_duration_ms===void 0?"\u2014":Me(o.request_duration_ms)),a("\u8F09\u5165\u8017\u6642",o.model_load_ms===null||o.model_load_ms===void 0?"\u2014":Me(o.model_load_ms)),a("\u6263\u9664\u8F09\u5165\u5F8C\u6D41\u7A0B\u6642\u9593",o.warm_duration_ms===null||o.warm_duration_ms===void 0?"\u2014":Me(o.warm_duration_ms)),Number(o.request_duration_ms)>0&&Number(o.model_load_ms)>=0){let v=Number(o.model_load_ms)/Number(o.request_duration_ms)*100;a("\u8F09\u5165\u5360\u6BD4",`${v.toFixed(v>=10?0:1)}%`)}o.eval_duration_ms!==null&&o.eval_duration_ms!==void 0&&a("\u63A8\u8AD6\u8017\u6642",Me(o.eval_duration_ms))}else if(e.key==="segment"||e.key==="test_stage")if(a("Model",l||o.model||i.model),a("\u72C0\u614B",o.status||n.status),e.key==="test_stage")a("\u9032\u5EA6",o.progress===null||o.progress===void 0?"":`${Number(o.progress)||0}%`),n.error&&a("\u932F\u8AA4",n.error);else{n.error&&a("\u932F\u8AA4",n.error);for(let[v,h]of Object.entries(i).slice(0,10))a(v,Sl(h))}return e.spans.length>1&&(e.key==="model_load"?a("\u5404\u6A21\u578B\u8F09\u5165",e.spans.map(v=>`${v.metadata?.source_stage||"model"} ${eo(v)} ${Me(v.metadata?.model_load_ms||0)}`).join(" \xB7 ")):(a("Span \u6578",e.spans.length),a("Span \u660E\u7D30",e.spans.map((v,h)=>`#${h+1} +${v.offset.toFixed(0)}ms/${Me(v.duration)}`).join(" \xB7 ")))),n.module&&a("Module",n.module),n.function&&a("Function",n.function),s}function Em(e){let t=String(e||"").trim();if(!t)return"";try{return new URL(t.includes("://")?t:`http://${t}`).hostname||t}catch{return t}}function Nl(e){let t=e?.metadata||{},s=String(t.provider_name||"").trim();if(s)return s;let a=String(t.active_base_url||t.base_url||e?.params?.url||"").trim();return Em(a)}function jm(e){let t=e?.metadata||{};return String(t.model||e?.params?.model||"").trim()}function eo(e){let t=Nl(e),s=jm(e);return s?t?`${t}:${s}`:s:""}function Nm(e){let t=new Set;for(let s of e?.spans||[]){let a=eo(s);a&&t.add(a)}return[...t]}function yr(e,t,s={}){let a=Zi({...e,spans:[t]},s);return[String(e.label||""),...a.map(([n,i])=>`${n}: ${i}`)].join(`
`)}function Cm(e,t){let s=e.spans||[],a=Array.isArray(e.decisions)?e.decisions:[],n=Nm(e),i=Array.isArray(e.displaySegments)?e.displaySegments:null,o=7,c=Math.max(1,Math.min(4,s.length)),l=s.length>1,u=i?12:l?Math.max(12,c*o):12,v=i?i.map(L=>{if(Number(L.duration)<=0)return"";let M=Math.max(0,Math.min(100,L.offset/t*100)),w=Math.min(100-M,L.duration/t*100);return`<span class="rag-wf-bar is-sequential${L.kind==="load"?" is-load":""}" style="left:${M.toFixed(3)}%;width:${w.toFixed(4)}%;top:0;height:12px;--bar-color:${L.color}"
            data-rag-wf-tip="${r(L.tip)}"
            aria-label="${r(L.tip)}" role="img"></span>`}).join(""):s.slice(0,4).map((L,M)=>{if(Number(L.duration)<=0)return"";let w=Math.max(0,Math.min(100,L.offset/t*100)),D=Math.max(.35,Math.min(100-w,L.duration/t*100)),Q=l?M*o:0,N=l?6:12,ne=yr(e,L);return`<span class="rag-wf-bar" style="left:${w.toFixed(3)}%;width:${D.toFixed(3)}%;top:${Q}px;height:${N}px"
            data-rag-wf-tip="${r(ne)}"
            aria-label="${r(ne)}" role="img"></span>`}).join(""),h=Array.isArray(e.detailSegments)?e.detailSegments:[],b=h.length>1?h.map(L=>{let M=L.kind==="load"?{...e,key:"model_load",label:`Model Load \xB7 ${e.label}`,spans:[L.span],duration:L.duration}:{...e,label:`${e.label} \u63A8\u8AD6`,spans:[L.span],duration:L.duration},w=Zi(M,{includeLoad:L.kind!=="stage"});return`<div class="rag-wf-detail-group">
              <div class="rag-wf-detail-group-head">
                <strong>${r(L.label)}</strong>
                <span>${r(Me(L.duration))}</span>
              </div>
              <div class="rag-wf-detail-grid">${w.map(([D,Q])=>`<span class="rag-wf-detail"><span>${r(D)}</span><strong>${r(Q)}</strong></span>`).join("")}</div>
            </div>`}).join(""):"",p=Zi(e).map(([L,M])=>`<span class="rag-wf-detail"><span>${r(L)}</span><strong>${r(M)}</strong></span>`).join(""),m=h.length>1?`<div class="rag-wf-details is-split">${b}</div>`:`<div class="rag-wf-details">${p}</div>`,y=s.length?s.some(L=>L.status==="error")?"is-error":"":"is-missing",_=s.length?Me(e.duration):"\u672A\u8A18\u9304";return`<details class="rag-wf-stage ${y}" style="--stage-color:${e.color}">
    <summary class="rag-wf-stage-summary">
      <span class="rag-wf-stage-head">
        <span class="rag-wf-stage-label">
          <i aria-hidden="true"></i>
          <span><strong>${r(e.label)}</strong><small>${r(e.hint)}</small>${n.length?`<small class="rag-wf-model-line">${r(n.join(" \xB7 "))}</small>`:""}${a.length?`<small class="rag-wf-decision-badge">${d(a.length)} \u6C7A\u7B56</small>`:""}</span>
        </span>
        <span class="rag-wf-stage-meta">${_} \xB7 ${s.length?`${s.length} span`:"\u2014"} <span class="rag-wf-chevron">${g("chevronRight",12)}</span></span>
      </span>
      <span class="rag-wf-track" style="height:${u}px">${v}</span>
    </summary>
    ${Pm(a)}
    ${m}
  </details>`}function Cl(e,t,s=!1){let a=e.response||{},n=e.client||{},i=e.models||[];return`<div class="rag-wf-summary">
      <span>\u7E3D\u8017\u6642 <strong>${r(Me(e.total))}</strong></span>
      <span>Server <strong>${r(Me(t))}</strong></span>
      ${n.total_ms?`<span>Client <strong>${r(Me(n.total_ms))}</strong></span>`:""}
      ${n.render_ms!==void 0?`<span>Render <strong>${r(Me(n.render_ms))}</strong></span>`:""}
      <span>\u5F15\u7528 <strong>${r(String(a.citation_count??"\u2014"))}</strong></span>
      <span>Abstain <strong>${a.abstain?"\u662F":"\u5426"}</strong></span>
      ${e.decisionCount?`<span>\u6C7A\u7B56 <strong>${d(e.decisionCount)}</strong></span>`:""}
      ${i.length?`<span>Model <strong>${r(i.join(" \xB7 "))}</strong></span>`:""}
      ${s?'<span class="rag-wf-updating">\u66F4\u65B0\u4E2D\u2026</span>':""}
    </div>`}function kr(e,t,s="\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\uFF0C\u67E5\u770B\u53C3\u6578\u3001Token\u3001TTFT\u3001\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207\u4F86\u6E90\u6578\u91CF\u3002Waterfall \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u5E73\u884C\u57F7\u884C\u7684 span \u6703\u4F9D\u5BE6\u969B\u6642\u9593\u91CD\u758A\u986F\u793A\u3002",{legend:a=""}={}){return`<div class="rag-wf-axis"><span>0 ms</span><span>${r(Me(t))}</span></div>
    ${a}
    <div class="rag-wf-stages">${(e||[]).map(n=>Cm(n,t)).join("")}</div>
    <p class="rag-wf-hint">${r(s)}</p>`}function Rm(e){let t=Array.isArray(e?.selected)?e.selected:e?.selected?[e.selected]:[],s=(Array.isArray(e?.options)?e.options:[]).filter(a=>t.includes(a.id)).map(a=>a.label||a.id);return s.length?s.join("\u3001"):t.length?t.join("\u3001"):"\u2014"}function Rl(e){if(e==null||e==="")return"\u2014";if(Array.isArray(e))return e.length?e.map(t=>Rl(t)).join("\u3001"):"\u2014";if(typeof e=="object")try{return JSON.stringify(e)}catch{return"\u2014"}return String(e)}function Im(e){let t=Object.entries(e||{}).filter(([,s])=>s!=null&&s!=="").slice(0,10);return t.length?`<div class="rag-wf-decision-result">
    ${t.map(([s,a])=>`<span class="rag-wf-decision-result-item"><span>${r(s)}</span><strong>${r(Rl(a))}</strong></span>`).join("")}
  </div>`:""}function Pm(e){return!Array.isArray(e)||!e.length?"":`<div class="rag-wf-decisions">
    <div class="rag-wf-decisions-head">
      <span>\u6C7A\u7B56\u8A18\u9304</span>
      <span class="badge badge-neutral badge-mono">${d(e.length)}</span>
    </div>
    ${e.map((t,s)=>{let a=Rm(t),n=(Array.isArray(t.options)?t.options:[]).map(i=>{let o=!!i.selected,c=i.evaluated!==!1;return`<div class="rag-wf-decision-option ${o?"is-selected":c?"is-considered":"is-skipped"}">
              <span class="rag-wf-decision-option-state">${r(o?"\u9078\u4E2D":c?"\u672A\u9078":"\u672A\u8A55\u4F30")}</span>
              <span class="rag-wf-decision-option-label">${r(i.label||i.id||"\u9078\u9805")}</span>
              <span class="rag-wf-decision-option-reason">${r(i.reason||"\u2014")}</span>
            </div>`}).join("");return`<details class="rag-wf-decision">
          <summary class="rag-wf-decision-summary">
            <span class="rag-wf-decision-seq">${s+1}</span>
            <span class="rag-wf-decision-question">${r(t.question||t.id||"\u6C7A\u7B56")}</span>
            <span class="rag-wf-decision-selected">${r(a)}</span>
            ${t.opaque?'<span class="rag-wf-decision-opaque">LLM \u9ED1\u7BB1</span>':""}
            <span class="rag-wf-chevron">${g("chevronRight",12)}</span>
          </summary>
          <div class="rag-wf-decision-body">
            <div class="rag-wf-decision-meta">
              <span>\u65B9\u6CD5</span><strong>${r(t.method||"\u2014")}</strong>
              <span>\u8017\u6642</span><strong>${r(Me(t.duration_ms||0))}</strong>
            </div>
            ${n||'<div class="rag-wf-decision-empty">\u6C92\u6709\u8A18\u9304\u9078\u9805\u3002</div>'}
            ${Im(t.result)}
            ${t.opaque?'<p class="rag-wf-decision-note">LLM \u5167\u90E8\u63A8\u7406\u4E0D\u53EF\u898B\uFF1B\u53EA\u8A18\u9304\u8F38\u5165\u6458\u8981\u3001\u8F38\u51FA\u8207\u8017\u6642\u3002</p>':""}
          </div>
        </details>`}).join("")}
  </div>`}function Il(e){let t=(e.stages||[]).some(i=>i.loadInfo),s=t?'<div class="rag-wf-legend"><span><i class="is-load"></i>Model Load\uFF08\u968E\u6BB5 bar \u524D\u6BB5\uFF09</span></div>':"",a=e.decisionCount?" \u6BCF\u500B\u968E\u6BB5\u53EF\u5C55\u958B\u6C7A\u7B56\u8A18\u9304\uFF1B\u672A\u8A55\u4F30\u7684\u9078\u9805\u6703\u6A19\u793A\u300C\u672A\u8A55\u4F30\u300D\uFF0C\u4E0D\u6703\u4E8B\u5F8C\u88DC\u7406\u7531\u3002":"",n=(e.structuredLaw?"\u6B64\u984C\u4F7F\u7528\u7D50\u69CB\u5316\u6CD5\u898F\u67E5\u8A62\uFF1A\u5BE6\u969B\u57F7\u884C Parsing\u3001\u6CD5\u898F\u6AA2\u7D22\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u3001\u6CD5\u689D\u8F09\u5165\u8207 Response\uFF1BEmbedding\uFF0FQdrant\uFF0FReranker\uFF0FContext\uFF0FLLM \u672A\u57F7\u884C\uFF0C\u56E0\u6B64\u4E0D\u5217\u5165\u6B64 waterfall\u3002":t?"\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7D50\u675F\u5F8C\u63A5\u7E8C\u4E0B\u4E00\u968E\u6BB5\uFF1BEmbedding\uFF0FLLM \u7684\u85CD\u8272\u524D\u6BB5\u70BA Model Load\uFF0C\u5F8C\u6BB5\u70BA\u63A8\u8AD6\u3002\u5BE6\u969B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001Token \u8207\u8F09\u5165\u5360\u6BD4\u53EF\u5C55\u958B\u67E5\u770B\u3002":"\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7D50\u675F\u5F8C\u63A5\u7E8C\u4E0B\u4E00\u968E\u6BB5\u3002\u5BE6\u969B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207 Token \u53EF\u5C55\u958B\u67E5\u770B\u3002")+a;return kr(e.stages,e.total,n,{legend:s})}function Da(e,{serverDurationMs:t=0,loading:s=!1,embedded:a=!1}={}){if(!e||typeof e!="object")return"";let n=jl(e,t),i=n.traceStatus;return`<section class="report-card rag-wf-card${a?" rag-wf-embedded":""}">
    <div class="rag-wf-head">
      <div class="report-title-group">
        <div class="report-kicker">RAG PIPELINE WATERFALL</div>
        <div class="report-title">Single Query Trace
          <span class="badge ${wr[i.tone]||wr.idle}">${r(i.label)}</span>
        </div>
        <div class="report-sub">Trace ID:
          <span class="mono">${r(n.requestId||"\u2014")}</span>
          \xB7 ${r(_e(n.startedAt))}
        </div>
      </div>
      <div class="rag-wf-actions">
        <a class="btn btn-secondary btn-sm" href="#/performance">
          ${g("activity",14)}<span>\u5B8C\u6574 Flow</span>
        </a>
      </div>
    </div>
    ${Cl(n,t,s)}
    ${Il(n)}
  </section>`}var zt=null,vn=0,hn=null,_r=null;function Om(){return zt?.isConnected||(zt=document.createElement("div"),zt.className="rag-wf-tooltip",zt.hidden=!0,document.body.appendChild(zt)),zt}function Sr(){vn&&(window.clearTimeout(vn),vn=0),hn=null,zt&&(zt.hidden=!0)}function Pl(e){if(!zt||zt.hidden||!e)return;let t=14,s=10,a=zt.getBoundingClientRect(),n=e.x+t,i=e.y+t;n+a.width>window.innerWidth-s&&(n=e.x-a.width-t),i+a.height>window.innerHeight-s&&(i=e.y-a.height-t),zt.style.left=`${Math.max(s,n)}px`,zt.style.top=`${Math.max(s,i)}px`}document.addEventListener("pointerover",e=>{let t=e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]");if(!t)return;let s=t.dataset.ragWfTip||"";!s||hn===t||(Sr(),hn=t,_r={x:e.clientX,y:e.clientY},vn=window.setTimeout(()=>{if(vn=0,hn!==t||!t.isConnected)return;let a=Om();a.textContent=s,a.hidden=!1,Pl(_r)},100))});document.addEventListener("pointermove",e=>{if(hn){if(!e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]")){Sr();return}_r={x:e.clientX,y:e.clientY},zt&&!zt.hidden&&Pl(_r)}});document.addEventListener("pointerout",e=>{let t=e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]");if(!t)return;let s=e.relatedTarget;s instanceof Node&&t.contains(s)||Sr()});window.addEventListener("scroll",Sr,{capture:!0,passive:!0});function Dm(e,t,s,a){if(a&&!e.length)return`<div class="report-card rag-wf-card">
      ${Fe({tone:"danger",title:"RAG Pipeline \u8B80\u53D6\u5931\u6557",text:r(a.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-rag-waterfall">${g("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;if(!e.length)return`<div class="report-card rag-wf-card">
      ${pt({iconName:"activity",title:s?"\u8B80\u53D6 RAG Pipeline\u2026":"\u5C1A\u7121 RAG Pipeline \u7D00\u9304",text:s?"\u6B63\u5728\u6574\u7406\u6700\u8FD1\u7684 RAG \u554F\u7B54 Trace\u3002":"\u7522\u751F\u65B0\u7684 RAG \u554F\u7B54\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A Parsing\u3001Embedding\u3001Qdrant\u3001Context\u3001LLM \u8207 Response \u7684 waterfall\u3002"})}
    </div>`;let n=e.find(u=>String(u.id)===String(t))||e[0],i=n.flow&&typeof n.flow=="object"?n.flow:{},o=jl(i,n.duration_ms),c=o.traceStatus,l=e.map(u=>{let v=El(u.flow||{});return`<option value="${r(String(u.id))}" ${String(u.id)===String(n.id)?"selected":""}>#${r(String(u.id))} \xB7 ${r(_e(u.started_at))} \xB7 ${r(Me(u.duration_ms))} \xB7 ${r(v.label)}</option>`}).join("");return`<section class="report-card rag-wf-card">
    <div class="rag-wf-head">
      <div class="report-title-group">
        <div class="report-kicker">RAG PIPELINE WATERFALL</div>
        <div class="report-title">Single Query Trace
          <span class="badge ${wr[c.tone]||wr.idle}">${r(c.label)}</span>
        </div>
        <div class="report-sub">Trace ID:
          <span class="mono">${r(o.requestId||n.request_id||"\u2014")}</span>
          \xB7 ${r(_e(n.started_at))}
        </div>
      </div>
      <div class="rag-wf-actions">
        <label class="rag-wf-select">Trace
          <select class="select" data-rag-trace-select aria-label="\u9078\u64C7 RAG Trace">${l}</select>
        </label>
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-rag-waterfall">
          ${g("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    ${Cl(o,n.duration_ms,s)}
    ${Il(o)}
  </section>`}function Bm(e){let t=Array.isArray(e?.segments)?e.segments:[],s=Array.isArray(e?.models)?e.models:[],a=e?.client||{},n=Math.max(...t.map(c=>Number(c.avg_ms)||0),1),i=a.samples?Me(a.avg_total_ms??0):"\u2014",o=a.samples?Me(a.avg_render_ms??0):"\u2014";return`<div class="perf-flow-stats">
    <div class="perf-stat-grid">
      <div class="perf-stat">
        <span class="perf-stat-value">${d(e?.avg_segments??0)}</span>
        <span class="perf-stat-label">\u5E73\u5747\u6BB5\u6578\uFF08\u6A23\u672C\uFF09</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${d(e?.max_segments??0)}</span>
        <span class="perf-stat-label">\u6700\u5927\u6BB5\u6578</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${d(e?.sample_size??0)}</span>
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
        ${s.length?`<div class="perf-model-list">${s.map(c=>`<div class="perf-model-row">
                    <span class="chip">${r(c.label||"\u2014")}</span>
                    <span class="perf-model-count">${d(c.value)} \u6B21${c.avg_ms?` \xB7 \u5E73\u5747 ${Me(c.avg_ms)}`:""}</span>
                  </div>`).join("")}</div>`:'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u6A21\u578B\u8CC7\u6599\uFF1B\u65B0\u7684 Flow \u6703\u5F9E params.model \u81EA\u52D5\u5F59\u6574\u3002</p>'}
      </div>
      <div class="perf-flow-stat-panel">
        <div class="report-section-head">
          <span class="report-section-title">\u6700\u6162\u5340\u6BB5\uFF08\u5E73\u5747\uFF09</span>
          <span class="muted" style="font-size:10.5px">\u6700\u8FD1 ${d(e?.sample_size??0)} \u7B46</span>
        </div>
        ${t.length?`<div class="perf-seg-list">${t.slice(0,6).map(c=>`<div class="perf-seg-row">
                    <span class="perf-seg-name" title="${r(c.label)}">${r(c.label)}</span>
                    <span class="perf-seg-track"><span style="width:${Math.max(2,(Number(c.avg_ms)||0)/n*100).toFixed(1)}%"></span></span>
                    <span class="perf-seg-ms">${Me(c.avg_ms)}</span>
                  </div>`).join("")}</div>`:'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u5340\u6BB5\u8017\u6642\uFF1B\u9700\u6709\u542B flow \u7684\u65B0\u7D00\u9304\u3002</p>'}
      </div>
    </div>
  </div>`}function Nt(e){let t=Math.max(0,Number(e)||0);if(!t)return"\u2014";if(t<1e3)return`${Math.round(t)} ms`;let s=Math.round(t/1e3),a=Math.floor(s/3600),n=Math.floor(s%3600/60),i=s%60;return a?`${a}h ${String(n).padStart(2,"0")}m ${String(i).padStart(2,"0")}s`:n?`${n}m ${String(i).padStart(2,"0")}s`:`${(t/1e3).toFixed(1)}s`}function Ol(e){let t=String(e?.task||"").trim();return t?t==="auto"?"\u81EA\u52D5\u63A5\u7E8C":`task ${t}`:"\u7D22\u5F15"}function Fm(e){let t=(e||[]).slice(-12);if(!t.length)return'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u7D22\u5F15\u7D00\u9304\u3002</p>';let s=Math.max(...t.map(a=>Number(a.points_per_second)||0),.1);return`<div class="index-run-bars">${t.map(a=>{let n=Number(a.points_per_second)||0,i=Math.max(2,n/s*100);return`<div class="index-run-row">
        <div class="index-run-label">
          <strong>${r(Ol(a))}</strong>
          <span>${r(_e(a.started_at))}</span>
        </div>
        <div class="index-run-track" title="${r(`${d(a.indexed_count)} \u7B46 \xB7 ${Nt(a.duration_ms)} \xB7 ${d(a.batch_count)} \u6279`)}">
          <span style="width:${i.toFixed(1)}%"></span>
        </div>
        <div class="index-run-value">
          <strong>${n.toFixed(1)}</strong><span>\u7B46/\u79D2</span>
          <em>${d(a.indexed_count)} \u7B46 \xB7 ${Nt(a.duration_ms)}</em>
        </div>
      </div>`}).join("")}</div>`}function Hm(e){let t=(Array.isArray(e.time_breakdown)?e.time_breakdown:[]).map(s=>({...s,ms:Number(s.ms)||0,percent:Number(s.percent)||0})).filter(s=>s.ms>0);return t.length?`<div class="index-breakdown-bar">${t.map(s=>`<span class="index-seg index-seg-${r(s.key)}" style="width:${Math.max(.5,s.percent).toFixed(2)}%" title="${r(`${s.label} ${Nt(s.ms)}\uFF08${s.percent.toFixed(1)}%\uFF09`)}"></span>`).join("")}</div>
    <div class="index-breakdown-legend">${t.map(s=>`<span class="index-legend-item">
            <i class="index-seg index-seg-${r(s.key)}"></i>
            <span>${r(s.label)}</span>
            <strong>${Nt(s.ms)}</strong>
            <em>${s.percent.toFixed(1)}%</em>
          </span>`).join("")}</div>`:'<div class="index-chart-empty">\u6B64\u7B46\u7D22\u5F15\u7D00\u9304\u5C1A\u672A\u5305\u542B\u968E\u6BB5\u8A08\u6642\uFF1B\u5F8C\u7E8C\u7D22\u5F15\u6703\u8A18\u9304 llama-server Embedding\u3001Qdrant Upsert \u8207 PostgreSQL \u7D22\u5F15\u7D00\u9304\u7684\u6642\u9593\u7D44\u6210\u3002</div>'}function zm(e,t){let s=(Array.isArray(e)?e:[]).map(L=>({elapsed:Math.max(0,Number(L.elapsed_s)||0),indexed:Math.max(0,Number(L.indexed)||0)})).filter(L=>L.indexed>0);if(s.length<2)return"";let a=Math.max(...s.map(L=>L.elapsed),(Number(t)||0)/1e3,1),n=Math.max(...s.map(L=>L.indexed),1),i=760,o=150,c=12,l=12,u=i-c*2,v=o-l*2,h=s.map(L=>[c+L.elapsed/a*u,o-l-L.indexed/n*v]),b=h.map(([L,M],w)=>`${w===0?"M":"L"}${L.toFixed(1)},${M.toFixed(1)}`).join(" "),p=`${b} L${h[h.length-1][0].toFixed(1)},${o-l} L${h[0][0].toFixed(1)},${o-l} Z`,m=Math.max(1,Math.ceil(h.length/14)),y=h.map(([L,M],w)=>w%m===0||w===h.length-1?`<circle cx="${L.toFixed(1)}" cy="${M.toFixed(1)}" r="2.6" />`:"").join(""),_=[0,1,2,3].map(L=>{let M=l+v/3*L;return`<line x1="${c}" y1="${M.toFixed(1)}" x2="${i-c}" y2="${M.toFixed(1)}" class="index-chart-grid" />`}).join("");return`<div class="index-chart-card index-progress-card">
    <div class="index-chart-head">
      <span>\u672C\u6B21\u7D22\u5F15\u9032\u5EA6</span>
      <span>${d(n)} \u7B46 \xB7 ${Nt(a*1e3)}</span>
    </div>
    <svg class="index-progress-svg" viewBox="0 0 ${i} ${o}" role="img" aria-label="\u7D22\u5F15\u9032\u5EA6\u6298\u7DDA\u5716">
      ${_}
      <path d="${p}" class="index-progress-area"></path>
      <path d="${b}" class="index-progress-line"></path>
      ${y}
      <line x1="${c}" y1="${o-l}" x2="${i-c}" y2="${o-l}" class="index-chart-axis"></line>
      <line x1="${c}" y1="${l}" x2="${c}" y2="${o-l}" class="index-chart-axis"></line>
    </svg>
    <div class="index-progress-labels">
      <span>0</span>
      <span>${Nt(a*500)}</span>
      <span>${Nt(a*1e3)}</span>
    </div>
  </div>`}function Um(e){if(!e||!e.latest)return"";let t=e.latest,s=Array.isArray(e.runs)?e.runs:[],a=e.average||{},n=t.coverage||{},i=n.total_judgments>0?`${d(n.indexed_judgments)} / ${d(n.total_judgments)}\uFF08${(100*n.indexed_judgments/n.total_judgments).toFixed(1)}%\uFF09`:"\u2014",o=[{label:"\u7576\u6B21\u57F7\u884C\u7B46\u6578",value:d(t.indexed_count),note:`${d(t.batch_count)} \u6279 \xD7 ${d(t.batch_size)} \u7B46`},{label:"\u5E73\u5747\u6BCF\u79D2\u7B46\u6578",value:`${(Number(t.points_per_second)||0).toFixed(1)}`,note:"\u7B46/\u79D2"},{label:"\u7576\u6B21\u4F7F\u7528\u6642\u9593",value:Nt(t.duration_ms),note:`${d(t.scanned_count)} \u7B46\u5DF2\u6383\u63CF`},{label:"\u5E73\u5747\u6BCF\u6279\u6642\u9593",value:Nt(t.batch_avg_ms),note:t.batch_min_ms||t.batch_max_ms?`\u6700\u5FEB ${Nt(t.batch_min_ms)} \xB7 \u6700\u6162 ${Nt(t.batch_max_ms)}`:"\u4EE5\u7E3D\u8017\u6642 \xF7 \u6279\u6578\u8A08\u7B97"}];return`<section class="index-perf-panel">
    <div class="index-perf-head">
      <div>
        <div class="report-section-title">\u7D22\u5F15\u6548\u80FD</div>
        <div class="index-perf-sub">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 \xB7 \u6700\u8FD1 ${d(e.run_count)} \u6B21\u57F7\u884C</div>
      </div>
      <span class="chip">${r(Ol(t))}</span>
    </div>
    <div class="index-perf-summary">
      ${o.map(c=>`<div class="index-perf-stat">
            <div class="summary-label">${r(c.label)}</div>
            <div class="index-perf-value">${r(c.value)}</div>
            <div class="index-perf-note">${r(c.note)}</div>
          </div>`).join("")}
    </div>
    <div class="index-perf-meta">
      <span><strong>\u6700\u8FD1\u4E00\u6B21</strong> ${r(_e(t.started_at))}</span>
      <span><strong>batch</strong> ${d(t.batch_size)} \u7B46\uFF0F\u6279</span>
      <span><strong>embedding \u4E0A\u9650</strong> ${t.max_chars?`${d(t.max_chars)} \u5B57`:"\u2014"}</span>
      <span><strong>collection</strong> ${d(t.collection_points)} points</span>
      <span><strong>\u8986\u84CB\u7387</strong> ${r(i)}</span>
      <span><strong>\u5E73\u5747\u6BCF\u6B21\u57F7\u884C</strong> ${Nt(a.duration_ms)} \xB7 ${(Number(a.points_per_second)||0).toFixed(1)} \u7B46/\u79D2</span>
    </div>
    <div class="index-charts">
      <div class="index-chart-card">
        <div class="index-chart-head">
          <span>\u6700\u8FD1\u7D22\u5F15\u541E\u5410</span>
          <span>\u7B46/\u79D2</span>
        </div>
        ${Fm(s)}
      </div>
      <div class="index-chart-card">
        <div class="index-chart-head">
          <span>\u6700\u65B0\u4E00\u6B21\u6642\u9593\u7D44\u6210</span>
          <span>${Nt(t.duration_ms)}</span>
        </div>
        ${Hm(t)}
      </div>
    </div>
    ${zm(t.progress,t.duration_ms)}
  </section>`}var Al=["#22d3ee","#a78bfa","#f59e0b","#ec4899","#3b82f6","#10b981","#f97316","#8b5cf6","#64748b"];function ql(e){let t=String(e?.host||e?.url||"").trim(),s=e?.port?`:${e.port}`:"";return`${t||"\u2014"}${s}`}function Gm(e,t,s,a){if(a&&!e)return`<div class="report-card rag-wf-card">
      ${Fe({tone:"danger",title:"\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline \u8B80\u53D6\u5931\u6557",text:r(a.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-index-pipeline">${g("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;let n=Array.isArray(e?.runs)?e.runs:[];if(!n.length)return`<div class="report-card rag-wf-card">
      ${pt({iconName:"layers",title:s?"\u8B80\u53D6\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline\u2026":"\u5C1A\u7121\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline \u7D00\u9304",text:s?"\u6B63\u5728\u6574\u7406\u6700\u8FD1\u7684\u7248\u672C\u5316\u7D22\u5F15\u7D00\u9304\u3002":"\u57F7\u884C\u300CQdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u300D\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A host/model\u3001Blue-Green collection \u8207\u5404\u968E\u6BB5\u8017\u6642\u3002"})}
    </div>`;let i=n.find(M=>String(M.id)===String(t))||e?.latest||n[n.length-1],o=i?.pipeline&&typeof i.pipeline=="object"?i.pipeline:null,l=[...n].reverse().map(M=>{let w=Number(M.pipeline?.version_id||M.version_id||0),D=w?`v${String(w).padStart(3,"0")}`:"\u7D22\u5F15";return`<option value="${r(String(M.id))}" ${String(M.id)===String(i.id)?"selected":""}>${r(`${_e(M.started_at)} \xB7 ${D} \xB7 ${Nt(M.duration_ms)}`)}</option>`}).join(""),u=Number(o?.version_id||i.version_id||0),v=u?`v${String(u).padStart(3,"0")}`:"\u2014",h=o?.host||{},b=ql(h),p=o?.model||i.model||"\u2014",m=Number(o?.total_ms)||Number(i.duration_ms)||0,y=Array.isArray(o?.stages)?o.stages:[],_=y.map((M,w)=>({...M,ms:Math.max(0,Number(M.duration_ms)||0),color:Al[w%Al.length]})).filter(M=>M.ms>0).map(M=>`<span class="index-pipeline-seg" style="width:${(M.ms/Math.max(1,m)*100).toFixed(2)}%;background:${r(M.color)}" title="${r(`${M.label} ${Nt(M.ms)}`)}"></span>`).join(""),L=y.map((M,w)=>{let D=Math.max(0,Number(M.duration_ms)||0),Q=m>0?D/m*100:0,N=M.host&&typeof M.host=="object"?M.host:null;return`<div class="index-pipeline-row">
        <span class="index-pipeline-step">${String(w+1).padStart(2,"0")}</span>
        <div class="index-pipeline-copy">
          <div class="index-pipeline-title">
            <strong>${r(M.label||M.key||"\u968E\u6BB5")}</strong>
            ${De(M.status||"success")}
          </div>
          <span class="index-pipeline-detail">${r(M.detail||"\u2014")}</span>
          ${N?`<span class="index-pipeline-host">${g("server",12)} ${r(ql(N))} \xB7 ${r(M.model||p)}</span>`:""}
        </div>
        <div class="index-pipeline-time">
          <strong>${Nt(D)}</strong>
          <span>${Q.toFixed(1)}%</span>
        </div>
      </div>`}).join("");return`<section class="index-perf-panel index-pipeline-panel">
    <div class="index-perf-head">
      <div>
        <div class="report-section-title">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</div>
        <div class="index-perf-sub">Blue-Green collection\u3001host/model \u8207\u968E\u6BB5\u8017\u6642</div>
      </div>
      <div class="index-pipeline-actions">
        <select class="select index-pipeline-select" data-index-pipeline-select aria-label="\u9078\u64C7\u7D22\u5F15 Pipeline \u7D00\u9304">${l}</select>
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-index-pipeline">${g("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    ${o?`<div class="index-pipeline-meta">
            <span><strong>\u7248\u672C</strong> ${r(v)}</span>
            <span><strong>collection</strong> ${r(String(o.collection||"\u2014"))}</span>
            <span><strong>\u6A21\u5F0F</strong> ${r(String(o.build_mode||"\u2014"))}</span>
            <span><strong>\u672C\u6B21</strong> ${o.resumed?`\u63A5\u7E8C\uFF08\u5DF2\u7D22\u5F15 ${d(o.resumed_indexed)} \u7B46\uFF09`:"\u65B0\u5EFA\u7248\u672C"}</span>
            <span><strong>Host</strong> ${r(b)}</span>
            <span><strong>Model</strong> ${r(String(p))}</span>
            <span><strong>\u7E3D\u8017\u6642</strong> ${Nt(m)}</span>
          </div>
          <div class="index-pipeline-bar">${_}</div>
          <div class="index-pipeline-list">${L}</div>`:'<div class="index-chart-empty">\u6B64\u7B46\u7D22\u5F15\u7D00\u9304\u5C1A\u672A\u5305\u542B Pipeline \u968E\u6BB5\u8CC7\u6599\uFF1B\u4E0B\u4E00\u6B21 Qdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u6703\u8A18\u9304 host/model \u8207\u5404\u968E\u6BB5\u8017\u6642\u3002</div>'}
  </section>`}function Qm(e){let t=Number(e.total)||0,s=Number(e.page_size)||25,a=Number(e.page)||1,n=Math.max(1,Math.ceil(t/s)),i=t?(a-1)*s+1:0,o=Math.min(a*s,t);return`<div class="pagination-bar">
    <div class="pagination-info">
      \u7B2C <strong>${a}</strong> / ${n} \u9801 \xB7
      \u986F\u793A ${d(i)}\u2013${d(o)} / ${d(t)} \u7B46
    </div>
    <div class="pagination-actions">
      <label class="page-size">\u6BCF\u9801
        <select class="select" data-page-size aria-label="\u6BCF\u9801\u7B46\u6578">
          ${Tl.map(c=>`<option value="${c}" ${c===s?"selected":""}>${c}</option>`).join("")}
        </select>
      </label>
      <button class="page-btn" type="button" data-action="prev-page" ${a<=1?"disabled":""} aria-label="\u4E0A\u4E00\u9801">${g("chevronLeft",13)}</button>
      <span class="page-btn" aria-hidden="true">${a}</span>
      <button class="page-btn" type="button" data-action="next-page" ${a>=n?"disabled":""} aria-label="\u4E0B\u4E00\u9801">${g("chevronRight",13)}</button>
    </div>
  </div>`}function Jm(e){let t=String(e?.module||"");return t.includes("static")||t.includes("frontend")?"#65a30d":t.includes("judgment.rag")?"#8b5cf6":t.includes("judgment.web.app")?"#3b82f6":t.includes("judgment.web.query")?"#d97706":t.includes("judgment.judgment_index")?"#0d9488":"#64748b"}function Vm(e){let t=Xi(e),s=Math.max(0,Math.min(8,Number(e.depth)||0));return{key:"segment",label:`${"\u203A ".repeat(s)}${e.name||"unnamed"}`,hint:[e.module||"\u2014",e.function||"\u2014"].join(" \xB7 "),color:Jm(e),spans:[{...t,status:e.status||"ok",error:e.error,metadata:e.metadata||{},params:e.params||{},started_at:e.started_at,finished_at:e.finished_at}],start:t.offset,end:t.end,duration:t.duration}}function Dl(e){return(e||[]).map(Vm)}function Wm(e,t){let s=e.flow&&typeof e.flow=="object"?e.flow:null,a=Array.isArray(s?.segments)?[...s.segments].sort((b,p)=>Number(b.seq)-Number(p.seq)):[],n=s?.summary||{},i=Array.isArray(n.models)?n.models:[],o=s?.client||{},c=s?.metadata||{},l=c.question||"",u=c.answer||"",v=l||u?`<div class="perf-flow-qa">
          ${l?`<div class="perf-flow-qa-row"><strong>RAG \u554F\u984C</strong><span>${r(l)}</span></div>`:""}
          ${u?`<div class="perf-flow-qa-row"><strong>RAG \u7B54\u6848</strong><span>${r(u)}</span></div>`:""}
        </div>`:"",h=Math.max(Number(s?.total_ms)||0,Number(e.duration_ms)||0,...a.map(b=>(Number(b.offset_ms)||0)+(Number(b.duration_ms)||0)),1);return`<details class="perf-record" ${t===0?"open":""}>
    <summary class="perf-record-summary">
      <span class="perf-record-id">#${r(String(e.id))}</span>
      <span class="perf-record-main">
        <span class="perf-record-title">${r(e.process||"\u672A\u547D\u540D")}</span>
        <span class="perf-record-path mono">${r(e.method||"")} ${r(e.path||"")}</span>
      </span>
      <span class="perf-record-time">${_e(e.started_at)}</span>
      <span class="perf-record-duration">${Me(e.duration_ms)}</span>
      ${De(e.status)}
      <span class="perf-record-chevron">${g("chevronRight",14)}</span>
    </summary>
    <div class="perf-record-body">
      <div class="perf-flow-meta">
        <span><strong>Request</strong> <span class="mono">${r(e.request_id||s?.request_id||"\u2014")}</span></span>
        <span><strong>Server</strong> ${Me(e.duration_ms)}</span>
        ${o.total_ms?`<span><strong>Client \u5168\u6D41\u7A0B</strong> ${Me(o.total_ms)}</span>`:""}
        ${o.render_ms!==void 0?`<span><strong>Render</strong> ${Me(o.render_ms)}</span>`:""}
        <span><strong>Flow</strong> ${a.length} \u6BB5</span>
        ${a.length?"<span><strong>Waterfall</strong> \u6BCF\u500B segment \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\u3001\u53EF\u9EDE\u9078\u5C55\u958B\u53C3\u6578</span>":""}
      </div>
      ${v}
      ${i.length?`<div class="chips perf-record-models">${i.map(b=>`<span class="chip">${r(b)}</span>`).join("")}</div>`:""}
      ${a.length?kr(Dl(a),h,"\u6B64 Flow \u4F7F\u7528\u8207 RAG Pipeline \u76F8\u540C\u7684 waterfall\uFF1B\u6BCF\u500B segment \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u9EDE\u9078\u53EF\u67E5\u770B\u53C3\u6578\u3001module\uFF0Ffunction\u3001\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207\u932F\u8AA4\u3002"):`<div class="perf-no-flow">\u6B64\u7D00\u9304\u6C92\u6709 flow \u660E\u7D30\uFF08\u53EF\u80FD\u662F\u820A\u8CC7\u6599\u6216 CLI \u7D00\u9304\uFF09\u3002${e.params_text&&e.params_text!=="{}"?`<pre>${r(e.params_text)}</pre>`:""}</div>`}
      ${s?`<details class="flow-json">
              <summary>Flow JSON \xB7 ${a.length} \u6BB5</summary>
              <pre>${r(JSON.stringify(s,null,2))}</pre>
            </details>`:""}
    </div>
  </details>`}var Ll={embedding:"Embedding",retrieval:"Qdrant \u6AA2\u7D22",rerank:"Reranker",context:"PostgreSQL \u53D6\u6587",llm:"LLM \u751F\u6210",validation:"\u5F15\u7528\u9A57\u8B49"};function Km(e){return{pending:"\u7B49\u5F85",running:"\u57F7\u884C\u4E2D",success:"\u5B8C\u6210",partial:"\u90E8\u5206\u6210\u529F",failed:"\u5931\u6557",skipped:"\u7565\u904E"}[e]||e||"\u672A\u77E5"}var Ym={embedding:"#3984c6",retrieval:"#d97706",rerank:"#8b5cf6",context:"#64748b",llm:"#16a34a",validation:"#8b5cf6"};function Xm(e,t){let s=Date.parse(e.started_at||""),a=Date.now(),n=Array.isArray(e.stage_order)?[...e.stage_order]:Object.keys(Ll);for(let u of t)u.stage&&!n.includes(u.stage)&&n.push(u.stage);let i=[],o=0;for(let u of n){let v=t.filter(p=>p.stage===u);if(!v.length)continue;let h=v.map(p=>{let m=Date.parse(p.started_at||""),y=Number.isFinite(s)&&Number.isFinite(m)?Math.max(0,m-s):0,_=Math.max(0,Number(p.duration_ms)||0);p.status==="running"&&Number.isFinite(m)&&(_=Math.max(_,a-m));let L=y+_;return o=Math.max(o,L),{offset:y,end:L,duration:_,status:p.status==="failed"?"error":p.status==="running"?"running":"ok",started_at:p.started_at,finished_at:p.finished_at,error:p.error_message,metadata:{...p.details||{},model:p.model,status:p.status,progress:Number(p.progress)||0,module:p.module,function:p.function},params:{model:p.model}}}),b=h.reduce((p,m)=>p+m.duration,0);i.push({key:"test_stage",label:Ll[u]||u,hint:`${h.length} \u500B\u7A0B\u5E8F`,color:Ym[u]||"#64748b",spans:h,start:h.length?Math.min(...h.map(p=>p.offset)):null,end:h.length?Math.max(...h.map(p=>p.end)):null,duration:b})}let c=e.status==="running"&&Number.isFinite(s)?Math.max(0,a-s):0,l=Math.max(Number(e.total_ms)||0,c,o,1);return{stages:i,total:l}}function Ba(e,t,s,a={}){let n=a.showHistory!==!1,i=[`<option value="" ${s?"":"selected"}>\u76EE\u524D\uFF0F\u6700\u65B0\u6E2C\u8A66</option>`,...(t||[]).map(L=>`<option value="${r(L.run_id)}" ${L.run_id===s?"selected":""}>${r(Km(L.status))} \xB7 ${r((L.question||"\u672A\u547D\u540D").slice(0,28))} \xB7 ${r(_e(L.started_at))}</option>`)].join(""),o=n?`<label class="test-flow-select-label">\u6B77\u53F2
        <select class="select" id="test-run-select">${i}</select>
      </label>
      <button class="btn btn-secondary btn-sm" type="button" id="test-flow-refresh">
        ${g("refresh",13)}<span>\u66F4\u65B0</span>
      </button>`:`<a class="btn btn-secondary btn-sm" href="#/performance">
        ${g("activity",13)}<span>\u6B77\u53F2 Flow</span>
      </a>`,c=`<div class="test-flow-head">
    <div class="test-flow-heading">
      <div class="eyebrow">PERFORMANCE TEST FLOW</div>
      <div class="test-flow-title">\u6E2C\u8A66\u6D41\u7A0B ${e?De(e.status):""}</div>
      <div class="test-flow-question">${e?r(e.question||"\u672A\u547D\u540D\u6E2C\u8A66"):"\u5C1A\u7121\u6E2C\u8A66\u6D41\u7A0B\u3002\u8ACB\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\uFF0C\u4E26\u5728 RAG \u9801\u63D0\u554F\u3002"}</div>
    </div>
    <div class="test-flow-actions">${o}</div>
  </div>`;if(!e)return`<div class="test-flow-panel card">${c}
      ${pt({iconName:"activity",title:"\u7B49\u5F85\u6E2C\u8A66\u6D41\u7A0B",text:"\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\u5F8C\uFF0C\u4E0B\u4E00\u6B21 RAG \u63D0\u554F\u6703\u57F7\u884C\u6240\u6709\u53EF\u7528\u6A21\u578B\uFF0C\u4E26\u5728\u9019\u88E1\u5373\u6642\u986F\u793A\u6BCF\u500B\u968E\u6BB5\u7684\u9032\u5EA6\u3002"})}
    </div>`;let l=Array.isArray(e.steps)?e.steps:[],u=Xm(e,l),v=e.models||{},h=e.status==="running"?`${Me(u.total)}\uFF08\u4F30\u7B97\uFF09`:Me(e.total_ms),b=l.find(L=>L.stage==="llm"&&L.model===e.summary?.primary_model)||l.find(L=>L.stage==="llm"&&L.details?.answer_preview),p=String(b?.details?.provider_name||"").trim(),m=p&&e.summary?.primary_model?`${p}:${e.summary.primary_model}`:e.summary?.primary_model||"",y=e.answer||b?.details?.answer_preview||"",_=`<div class="test-flow-answer">
    <div class="test-flow-answer-head">
      <span>RAG \u5F15\u64CE\u7B54\u6848</span>
      ${m?`<span class="mono">${r(m)}</span>`:""}
    </div>
    <p>${y?r(y):e.status==="running"?"\u6E2C\u8A66\u9032\u884C\u4E2D\uFF0C\u5C1A\u672A\u7522\u751F\u6700\u7D42\u7B54\u6848\u3002":"\u6B64\u6E2C\u8A66\u6C92\u6709\u4FDD\u5B58\u53EF\u986F\u793A\u7684\u7B54\u6848\u3002"}</p>
  </div>`;return`<div class="test-flow-panel card">
    ${c}
    <div class="test-flow-meta">
      <span><strong>Run</strong> <span class="mono">${r(e.run_id)}</span></span>
      <span><strong>\u958B\u59CB</strong> ${r(_e(e.started_at))}</span>
      <span><strong>\u7E3D\u8017\u6642</strong> ${h}</span>
      <span><strong>Embedding</strong> ${Array.isArray(v.embedding)?v.embedding.length:0} \u500B</span>
      <span><strong>LLM</strong> ${Array.isArray(v.llm)?v.llm.length:0} \u500B</span>
      <span><strong>\u968E\u6BB5</strong> ${r(e.stage_label||e.stage||"\u2014")}</span>
    </div>
    ${_}
    ${u.stages.length?kr(u.stages,u.total,"\u6E2C\u8A66 Flow \u4F7F\u7528\u8207 RAG Pipeline \u76F8\u540C\u7684 waterfall\uFF1B\u6BCF\u500B\u7A0B\u5E8F\u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u9EDE\u9078\u53EF\u67E5\u770B\u6A21\u578B\u3001\u72C0\u614B\u3001\u9032\u5EA6\u3001module\uFF0Ffunction \u8207\u932F\u8AA4\u3002"):'<p class="muted">\u6B64\u6E2C\u8A66\u6C92\u6709\u5340\u6BB5\u8CC7\u6599\u3002</p>'}
    <div class="test-flow-foot">
      <span>${e.status==="running"?"\u6E2C\u8A66\u57F7\u884C\u4E2D\uFF1B\u6B64\u5716\u8868\u6703\u81EA\u52D5\u66F4\u65B0\u3002":n?"\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF1B\u53EF\u5F9E\u4E0A\u65B9\u300C\u6B77\u53F2\u300D\u9078\u55AE\u9084\u539F\u5176\u4ED6 Flow\u3002":"\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF1B\u53EF\u81F3\u6548\u80FD\u5831\u8868\u67E5\u770B\u6B77\u53F2 Flow\u3002"}</span>
      ${m?`<span class="mono">primary=${r(m)}</span>`:""}
    </div>
  </div>`}function Ml(e){let t=Array.isArray(e.rows)?e.rows:[],s=Array.isArray(e.summary)?e.summary:[],a=e.flow_stats||e.meta?.flow_stats||{},n=e.index_stats||null;return`<div class="report-card performance-flow-report" data-database="performance">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">PERFORMANCE FLOW REPORT</div>
        <div class="report-title">
          \u6548\u80FD\u5831\u8868 ${De(e.status||"ok")}
          <span class="chip">performance_records</span>
        </div>
        <div class="report-sub">
          ${d(e.total)} \u7B46\u7B26\u5408 \xB7 ${Me(e.duration_ms)} \xB7
          \u6BCF\u6B21\u57F7\u884C\u6309\u9215\u7684\u5B8C\u6574 Flow
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-csv" ${t.length?"":"disabled"}>${g("download",14)}<span>CSV</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-json" ${t.length?"":"disabled"}>${g("file",14)}<span>JSON</span></button>
      </div>
    </div>
    ${s.length?`<div class="summary-strip">${s.map(i=>`<div class="summary-item">
                <div class="summary-label">${r(i.label)}</div>
                <div class="summary-value">${r(i.value)}</div>
              </div>`).join("")}</div>`:""}
    ${Um(n)}
    ${Bm(a)}
    <div class="report-section-head perf-flow-list-head">
      <span class="report-section-title">Flow \u7D00\u9304</span>
      <span class="muted" style="font-size:10.5px">\u9EDE\u64CA\u5217\u5C55\u958B\u6A21\u7D44\u3001\u51FD\u6578\u3001\u53C3\u6578\u8207\u5340\u6BB5\u8017\u6642</span>
    </div>
    <div class="perf-record-list">
      ${t.length?t.map((i,o)=>Wm(i,o)).join(""):pt({iconName:"activity",title:"\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684 Flow",text:"\u653E\u5BEC\u65E5\u671F\u3001\u6A21\u578B\u6216\u8017\u6642\u689D\u4EF6\u5F8C\u518D\u8A66\u4E00\u6B21\u3002"})}
    </div>
    ${Qm(e)}
    <details class="perf-query-details">
      <summary>\u67E5\u8A62\u8A9E\u53E5\u8207\u8B66\u544A</summary>
      <div class="query-box">
        <pre class="query-code">${r(e.query_text||"\u2014")}</pre>
        <button class="btn btn-secondary btn-sm btn-copy" type="button" data-action="copy-query">
          ${g("copy",12)}<span>\u8907\u88FD</span>
        </button>
      </div>
      ${Array.isArray(e.warnings)&&e.warnings.length?`<div class="warnings">${e.warnings.map(i=>`<div class="warning-line">${r(i)}</div>`).join("")}</div>`:""}
    </details>
  </div>`}async function Zm(e,t){let s=ms(),a=!1,n=Yi(),i={processes:[],modules:[],statuses:[],methods:[],models:[]},o=1,c=25,l=null,u=[],v="",h=!1,b=null,p=!1,m=null,y="",_=!1,L=null,M=!1;e.innerHTML=`<section class="page data-page performance-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">PERFORMANCE</div>
        <div class="data-title-line">
          <h1 class="page-title">\u6548\u80FD\u5831\u8868</h1>
          <p class="page-subtitle data-page-subtitle">\u8A18\u9304\u6BCF\u6B21\u57F7\u884C\u6309\u9215\u5F9E\u63A5\u6536\u547D\u4EE4\u5230\u56DE\u50B3\u7D50\u679C\u7684\u5B8C\u6574 Flow\uFF1A\u6A21\u7D44\u3001\u51FD\u6578\u3001\u53C3\u6578\u3001\u6A21\u578B\u8207\u5340\u6BB5\u8017\u6642\u3002</p>
        </div>
      </div>
      <div class="page-actions">
        ${s?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':""}
        <span class="badge badge-neutral badge-mono" id="performance-meta">PERFORMANCE \xB7 \u8B80\u53D6\u4E2D</span>
        <button class="btn btn-secondary" type="button" id="performance-refresh">
          ${g("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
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
                    ${g("search",15)}<span>\u57F7\u884C\u67E5\u8A62</span>
                  </button>
                </div>
              </form>
              <div class="sidebar-note">Flow \u5BEB\u5165 PostgreSQL \u7684 performance_records.flow\uFF08JSON\uFF09\uFF0C\u9810\u8A2D\u4FDD\u7559\u81F3\u5C11 90 \u5929\uFF1B\u53EF\u4F9D\u6A21\u578B\u3001\u7A0B\u5E8F\u3001\u6A21\u7D44\u8207\u8017\u6642\u7BE9\u9078\u3002</div>
            </aside>
            <section class="query-main" id="performance-main" aria-label="\u6548\u80FD\u5831\u8868" aria-live="polite">
              <div id="performance-test-flow"></div>
              <div id="performance-report">${fn({label:"\u6548\u80FD\u5831\u8868"})}</div>
            </section>
          </div>
        </div>
      <div id="performance-panel-pipeline" hidden></div>
      <div id="performance-panel-index-pipeline" hidden></div>
      <div id="performance-panel-benchmark" hidden></div>
    </section>
  </section>`;let w=e.querySelector("#performance-filter-fields"),D=e.querySelector("#performance-filter-form"),Q=e.querySelector("#performance-test-flow"),N=e.querySelector("#performance-report"),ne=e.querySelector("#performance-panel-pipeline"),ce=e.querySelector("#performance-panel-index-pipeline"),ee=e.querySelector("#performance-meta"),P=e.querySelector("#performance-refresh"),S={overview:e.querySelector("#performance-panel-overview"),pipeline:e.querySelector("#performance-panel-pipeline"),"index-pipeline":e.querySelector("#performance-panel-index-pipeline"),benchmark:e.querySelector("#performance-panel-benchmark")},C=Zt("performance",_l,"overview"),J=Y=>{C=_l.includes(Y)?Y:"overview",Lt("performance",C);for(let[W,ve]of Object.entries(S))ve&&(ve.hidden=W!==C);C==="benchmark"?ee.textContent="BENCHMARK \xB7 RAG":C==="pipeline"?ee.textContent="PERFORMANCE \xB7 RAG WATERFALL":C==="index-pipeline"?ee.textContent="PERFORMANCE \xB7 INDEX PIPELINE":l&&(ee.textContent=`PERFORMANCE \xB7 ${d(l.total)} \u7B46`)},O=ll(e,{onNavigate:Y=>J(Y)});s&&(Q.innerHTML=fa("\u7CFB\u7D71\u6E2C\u8A66\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u6548\u80FD\u5831\u8868\u3001RAG Pipeline \u8207\u7D22\u5F15 Pipeline\uFF1B\u6E2C\u8A66\u6D41\u7A0B\u8207 Benchmark \u57F7\u884C\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));let z=()=>{ne&&(ne.innerHTML=Dm(u,v,h,b))},oe=async({force:Y=!1}={})=>{if(!(a||h)){if(p&&!Y){z();return}h=!0,u.length||z();try{let W=await H.performance({keyword:"/api/rag"},1,50);if(a)return;let ve=(Array.isArray(W.rows)?W.rows:[]).filter(ge=>ge.flow&&(String(ge.path||"").includes("/api/rag")||String(ge.process||"").includes("RAG")));u=ve,(!v||!ve.some(ge=>String(ge.id)===String(v)))&&(v=ve[0]?String(ve[0].id):""),b=null,p=!0}catch(W){if(a)return;b=W}finally{a||(h=!1,z())}}},le=()=>{ce&&(ce.innerHTML=Gm(m,y,_,L))},B=async({force:Y=!1}={})=>{if(!(a||_)){if(M&&!Y){le();return}_=!0,m||le();try{let W=await H.performance({},1,1);if(a)return;m=W.index_pipeline||W.index_stats||null;let ve=Array.isArray(m?.runs)?m.runs:[];(!y||!ve.some(ge=>String(ge.id)===String(y)))&&(y=m?.latest?String(m.latest.id):""),L=null,M=!0}catch(W){if(a)return;L=W}finally{a||(_=!1,le())}}},be=Y=>{if(J(Y),Y==="benchmark"){if(s){let W=S.benchmark;W&&(W.innerHTML=fa("RAG Benchmark \u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u6548\u80FD\u5831\u8868\u8207 Pipeline\uFF1BBenchmark \u984C\u5EAB\u3001\u6A21\u578B\u8A2D\u5B9A\u3001\u57F7\u884C\u8207\u8A55\u5206\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));return}O.show()}Y==="pipeline"&&oe(),Y==="index-pipeline"&&B()},ue=Y=>{Y.detail?.route==="performance"&&be(Y.detail.tab||"overview")};window.addEventListener("judgment:subnav",ue);let Ee=document.querySelector('[data-nav-group="performance"] [data-nav-tab="benchmark"]'),Ie=Ee?.querySelector("[data-performance-lock]");Ee&&(Ee.classList.toggle("is-demo-locked",s),s?Ee.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Benchmark \u57F7\u884C":delete Ee.dataset.demoLockTooltip,Ie&&(Ie.hidden=!s)),ne?.addEventListener("change",Y=>{Y.target.matches("[data-rag-trace-select]")&&(v=String(Y.target.value||""),z())}),ne?.addEventListener("click",Y=>{Y.target.closest('[data-action="refresh-rag-waterfall"]')&&oe({force:!0})}),ce?.addEventListener("change",Y=>{Y.target.matches("[data-index-pipeline-select]")&&(y=String(Y.target.value||""),le())}),ce?.addEventListener("click",Y=>{Y.target.closest('[data-action="refresh-index-pipeline"]')&&B({force:!0})});let Ne=null,Ue=[],ke="",k=null,A="",E=()=>{w.innerHTML=Am(i,n)},K=()=>{let Y=JSON.stringify({selected:ke,tick:Ne?.status==="running"?Math.floor(Date.now()/1e3):0,runs:Ue.map(W=>`${W.run_id}:${W.status}`),run:Ne?{run_id:Ne.run_id,status:Ne.status,progress:Ne.progress,total_ms:Ne.total_ms,steps:(Ne.steps||[]).map(W=>`${W.stage}:${W.model}:${W.status}:${W.progress}:${W.duration_ms}`)}:null});Y!==A&&(A=Y,Q.innerHTML=Ba(Ne,Ue,ke))},pe=async()=>{if(!s)try{let Y=await H.testRuns(30);if(a)return;Ue=Array.isArray(Y.runs)?Y.runs:[]}catch{if(a)return;Ue=[]}},re=async(Y=null)=>{if(!s)try{let W=Y&&!ke?Y:ke?await H.testRun(ke):await H.testRunCurrent();if(a)return;Ne=W.run||null,!ke&&Ne&&Ne.status!=="running"&&!Ue.some(ve=>ve.run_id===Ne.run_id)&&await pe(),K()}catch{if(a)return;Ne=null,K()}},R=async(Y=null)=>{a||ke||await re(Y)},F=()=>{s||a||k||(k=Bt("test-runs",(Y,W)=>R(W?.snapshot||null)))};Q.addEventListener("change",async Y=>{Y.target.id==="test-run-select"&&(ke=String(Y.target.value||""),await re())}),Q.addEventListener("click",async Y=>{Y.target.closest("#test-flow-refresh")&&(ke="",await pe(),await re())});let G=async(Y=o,{quiet:W=!1}={})=>{o=Math.max(1,Number(Y)||1),n=kl();let ve=`judgment.performance.result.v1:${JSON.stringify({filters:n,page:o,pageSize:c})}`,ge=Os(ve,120*1e3);ge&&o===1&&(l=ge,N.innerHTML=Ml(ge),ee.textContent=`PERFORMANCE \xB7 ${d(ge.total)} \u7B46`);let Ve=N.querySelector(".report-card"),nt=document.activeElement?.matches?.("[data-page-size]")?document.activeElement.value:null;!!Ve?N.setAttribute("aria-busy","true"):(N.removeAttribute("aria-busy"),N.innerHTML=fn({label:"\u6548\u80FD\u5831\u8868"}));let yt=e.querySelector("#performance-run");W||qe(yt,!0,"\u67E5\u8A62\u4E2D\u2026");try{let he=await H.performance(n,o,c);if(a)return;if(l=he,Ts(ve,he),he.index_pipeline){m=he.index_pipeline;let We=Array.isArray(m.runs)?m.runs:[];(!y||!We.some(lt=>String(lt.id)===String(y)))&&(y=m.latest?String(m.latest.id):""),M=!0,L=null}if(o=Number(he.page)||o,c=Number(he.page_size)||c,N.removeAttribute("aria-busy"),N.innerHTML=Ml(he),nt!==null){let We=N.querySelector("[data-page-size]");We&&(We.value=String(c),We.focus({preventScroll:!0}))}ee.textContent=`PERFORMANCE \xB7 ${d(he.total)} \u7B46`,ee.className="badge badge-neutral badge-mono"}catch(he){if(a)return;N.removeAttribute("aria-busy"),N.innerHTML=vr(he,{label:"\u6548\u80FD\u5831\u8868"}),q(he.message||"\u6548\u80FD\u5831\u8868\u67E5\u8A62\u5931\u6557\u3002","danger")}finally{a||qe(yt,!1)}},se=async()=>{let Y=Os("judgment.performance.options.v1",3e5);if(Y){i=Y,E(),H.performanceOptions().then(W=>{i=W,Ts("judgment.performance.options.v1",W),E()}).catch(()=>{});return}try{i=await H.performanceOptions(),Ts("judgment.performance.options.v1",i)}catch{i={processes:[],modules:[],statuses:[],methods:[],models:[]}}E()};return D.addEventListener("submit",Y=>{Y.preventDefault(),G(1)}),e.querySelector('[data-action="reset"]').addEventListener("click",()=>{n=Yi(),o=1,E(),G(1)}),P.addEventListener("click",async()=>{if(C==="pipeline"){qe(P,!0,"\u6574\u7406\u4E2D\u2026");try{await oe({force:!0})}finally{a||qe(P,!1)}return}if(C==="index-pipeline"){qe(P,!0,"\u6574\u7406\u4E2D\u2026");try{await B({force:!0})}finally{a||qe(P,!1)}return}if(C==="benchmark"){if(s)return;qe(P,!0,"\u6574\u7406\u4E2D\u2026");try{await O.refresh()}finally{a||qe(P,!1)}return}n=kl(),P.disabled=!0,qe(P,!0,"\u6574\u7406\u4E2D\u2026"),await se(),await pe(),a||await re(),a||await G(1),a||(P.disabled=!1,qe(P,!1))}),N.addEventListener("click",async Y=>{let W=Y.target.closest("[data-action]");if(!W||!l)return;let ve=W.dataset.action;if(ve==="retry"){G(o);return}if(ve==="prev-page"){G(Math.max(1,Number(l.page)-1),{quiet:!0});return}if(ve==="next-page"){let ge=Math.max(1,Math.ceil(Number(l.total)/Number(l.page_size)));G(Math.min(ge,Number(l.page)+1),{quiet:!0});return}if(ve==="copy-query"){let ge=await Ws(l.query_text||"");q(ge?"\u67E5\u8A62\u8A9E\u53E5\u5DF2\u8907\u88FD\u3002":"\u7121\u6CD5\u8907\u88FD\u67E5\u8A62\u8A9E\u53E5\u3002",ge?"ok":"warn");return}if(ve==="export-json"){let ge=`performance-page-${l.page}.json`;Vt(ge,JSON.stringify($r(l),null,2),"application/json;charset=utf-8"),q(`\u5DF2\u532F\u51FA ${ge}`,"ok");return}if(ve==="export-csv"){let ge=`performance-page-${l.page}.csv`;Vt(ge,hr(l),"text/csv;charset=utf-8"),q(`\u5DF2\u532F\u51FA ${ge}`,"ok")}}),N.addEventListener("change",Y=>{Y.target.matches("[data-page-size]")&&(c=Number(Y.target.value)||25,Tl.includes(c)||(c=25),G(1,{quiet:!0}))}),C!=="overview"&&be(C),s?(await se(),a||await G(1)):(await Promise.allSettled([se(),pe()]),a||(await re(),await G(1),F())),t&&typeof t.setTitle=="function"&&t.setTitle(Jt),()=>{a=!0,window.removeEventListener("judgment:subnav",ue),k&&k(),O.destroy()}}var Zl="q",ed="share",co="contentId",lo="rag/share",Bl="https://judgment.ragdemo.win",eg=[["off_topic","\u7B54\u975E\u6240\u554F"],["supplement","\u88DC\u5145\u4E8B\u9805"],["suggested_answer","\u5EFA\u8B70\u65B0\u7B54\u6848"]],Fl=0;function tg(){return Fl+=1,`rag-opinion-panel-${Fl}`}function sg(e){let t=eg.map(([s,a])=>`<label class="rag-opinion-option">
      <input type="checkbox" name="opinion_reason" value="${r(s)}" />
      <span>${r(a)}</span>
    </label>`).join("");return`<section class="rag-opinion-panel" id="${e}" data-rag-opinion-panel hidden>
    <form class="rag-opinion-form" data-rag-opinion-form>
      <div class="rag-opinion-head">
        <div class="rag-opinion-title-group">
          <span class="rag-opinion-kicker">ANSWER OPINION</span>
          <strong class="rag-opinion-title">\u610F\u898B\u56DE\u994B</strong>
        </div>
        <button class="rag-opinion-close" type="button" data-rag-opinion-action="close" aria-label="\u95DC\u9589\u610F\u898B\u56DE\u994B">${g("x",14)}</button>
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
  </section>`}var ag=["\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u5982\u4F55\u8655\u7406\u91D1\u878D\u6D88\u8CBB\u722D\u8B70\uFF1F","\u8B49\u5238\u4EA4\u6613\u6CD5\u5C0D\u5167\u7DDA\u4EA4\u6613\u6709\u4EC0\u9EBC\u898F\u7BC4\uFF1F","\u9280\u884C\u6CD5\u5C0D\u5438\u6536\u5B58\u6B3E\u8207\u6388\u4FE1\u6709\u54EA\u4E9B\u9650\u5236\uFF1F","\u9280\u884C\u6CD5\u5C0D\u5F9E\u696D\u4EBA\u54E1\u6709\u90A3\u4E9B\u898F\u5B9A\uFF1F","\u4FDD\u96AA\u6CD5\u5C0D\u65BC\u696D\u52D9\u54E1\u4E0D\u7576\u62DB\u652C\u7684\u8CAC\u4EFB\u898F\u5B9A\uFF1F","\u9280\u884C\u6CD5\u6709\u591A\u5C11\u689D\u6587\uFF1F","\u8B49\u5238\u71DF\u696D\u54E1\u5E38\u89F8\u72AF\u4EC0\u9EBC\u6CD5\u898F\u6216\u547D\u4EE4\uFF1F","\u6709\u54EA\u4E9B\u6CD5\u898F\u662F\u548C\u58FD\u96AA\u53CA\u7522\u96AA\u76F8\u95DC\u7684\uFF1F"];function ng(){return`<div class="answer-placeholder">
    <span class="empty-icon">${g("sparkles",26)}</span>
    <h2 class="empty-title">\u7B54\u6848\u53EA\u6703\u4F86\u81EA\u6AA2\u7D22\u5230\u7684\u5224\u6C7A\u53CA\u6CD5\u898F\u7247\u6BB5</h2>
    <p class="empty-text">\u9001\u51FA\u554F\u984C\u5F8C\uFF0C\u7CFB\u7D71\u6703\u5148\u4EE5 Qdrant \u6AA2\u7D22\u5224\u6C7A\uFF0C\u518D\u7531 LLM \u4F9D\u6AA2\u7D22\u7247\u6BB5\u751F\u6210\u56DE\u7B54\u4E26\u6A19\u793A\u5F15\u7528\u7DE8\u865F\u3002
      \u82E5\u5411\u91CF\u7D22\u5F15\u6216 LLM \u5C1A\u672A\u5C31\u7DD2\uFF0C\u6703\u660E\u78BA\u986F\u793A\u964D\u7D1A\u72C0\u614B\uFF0C\u4E0D\u6703\u6191\u7A7A\u751F\u6210\u7B54\u6848\u3002</p>
  </div>`}function so(){return`<section class="card answer-card rag-empty-answer">${ng()}</section>`}function td(e,t={}){let s=r(e),n=!!(t?.feedback||{}).token,o=String(t?.feedback_sentiment||"")==="unsatisfied",c=n?tg():"";return`<div class="rag-answer-actions" role="group" aria-label="\u56DE\u7B54\u64CD\u4F5C">
    <button class="rag-answer-action" type="button" data-rag-answer-action="copy" data-question="${s}" title="\u8907\u88FD\u56DE\u7B54" aria-label="\u8907\u88FD\u56DE\u7B54">${g("copy",15)}<span class="sr-only">\u8907\u88FD\u56DE\u7B54</span></button>
    <button class="rag-answer-action" type="button" data-rag-answer-action="share" data-question="${s}" title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${g("share",15)}<span class="sr-only">\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
    <button class="rag-answer-action" type="button" data-rag-answer-action="reask" data-question="${s}" title="\u91CD\u65B0\u751F\u6210\u56DE\u7B54" aria-label="\u91CD\u65B0\u751F\u6210\u56DE\u7B54">${g("refresh",15)}<span class="sr-only">\u91CD\u65B0\u751F\u6210\u56DE\u7B54</span></button>
    ${n?`<button class="rag-answer-feedback${o?" is-selected":""}" type="button" data-rag-answer-action="feedback" data-question="${s}" aria-expanded="false" aria-controls="${c}" aria-label="\u610F\u898B\u56DE\u994B">
            <span class="rag-answer-feedback-mark">${g("message",14)}</span>
            <span class="rag-answer-feedback-copy"><strong>\u610F\u898B\u56DE\u994B</strong><small>${o?"\u5DF2\u9001\u51FA\u610F\u898B":"\u56DE\u5831\u7B54\u6848\u554F\u984C"}</small></span>
          </button>`:""}
  </div>
  ${n?sg(c):""}`}function Hl(e,t,{complete:s=!0}={}){let a=r(e);return`<div class="rag-turn${s?" is-complete":" is-pending"}">
    <div class="rag-user-block">
      <div class="rag-user-bubble">${a}</div>
      <div class="rag-user-actions" role="group" aria-label="\u554F\u984C\u64CD\u4F5C">
        <button class="rag-user-action" type="button" data-rag-question-action="copy" data-question="${a}" title="\u8907\u88FD\u554F\u984C" aria-label="\u8907\u88FD\u554F\u984C">${g("copy",15)}<span class="sr-only">\u8907\u88FD\u554F\u984C</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="share" data-question="${a}" title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${g("share",15)}<span class="sr-only">\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="edit" data-question="${a}" title="\u7DE8\u8F2F\u554F\u984C" aria-label="\u7DE8\u8F2F\u554F\u984C">${g("edit",15)}<span class="sr-only">\u7DE8\u8F2F\u554F\u984C</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="reask" data-question="${a}" title="\u91CD\u65B0\u63D0\u554F" aria-label="\u91CD\u65B0\u63D0\u554F">${g("refresh",15)}<span class="sr-only">\u91CD\u65B0\u63D0\u554F</span></button>
      </div>
    </div>
    <div class="rag-answer-block">
      <section class="card rag-assistant-turn" data-rag-answer>${t}</section>
    </div>
  </div>`}function rg(e){let t=new URL(window.location.href);return t.search="",t.hash=`#/${lo}?${co}=${encodeURIComponent(e)}`,t.toString()}function ig(){let e=window.location.hash.replace(/^#\/?/,""),[t,s=""]=e.split("?"),a=t.replace(/\/+$/,"");if(a===lo)return String(new URLSearchParams(s).get(co)||"").trim();let n=a.match(/^rag\/share\/([^/]+)$/);if(!n)return"";try{return decodeURIComponent(n[1])}catch{return n[1]}}function ao({keepToken:e=!1,token:t=""}={}){try{let s=new URL(window.location.href);s.searchParams.delete(Zl),s.searchParams.delete(ed),s.hash=e&&t?`#/${lo}?${co}=${encodeURIComponent(t)}`:"#/rag",window.history.replaceState(null,"",`${s.pathname}${s.search}${s.hash}`)}catch{}}function og(){try{let e=new URL(window.location.href),t=String(e.searchParams.get(ed)||"").trim(),s=ig()||t,a=String(e.searchParams.get(Zl)||"").trim();return!s&&!a?null:{token:s.slice(0,64),question:a.slice(0,500)}}catch{return null}}function no(e){if(!e)return"";let t=Array.from(e.querySelectorAll("[data-rag-answer] .answer-text")).map(a=>String(a.textContent||"").trim()).filter(Boolean);if(t.length)return t.join(`

`);let s=e.querySelector("[data-rag-answer]");return s?String(s.innerText||"").trim():""}function cg(e){let t=e&&typeof e=="object"?e:{};return{status:t.status,answer:t.answer,answer_source:t.answer_source,notice:t.notice,citations:Array.isArray(t.citations)?t.citations:[],judgments:Array.isArray(t.judgments)?t.judgments:[],reference_judgments:Array.isArray(t.reference_judgments)?t.reference_judgments:[],law_sources:Array.isArray(t.law_sources)?t.law_sources:[],matched_terms:Array.isArray(t.matched_terms)?t.matched_terms:[],law_answer:t.law_answer,law_framework:t.law_framework,llm_model:t.llm_model,embedding_model:t.embedding_model,duration_ms:t.duration_ms,show_sources:t.show_sources,retrieval:t.retrieval,rerank_degraded:t.rerank_degraded,degraded_reason:t.degraded_reason,partial:!1,streaming:!1}}async function ro(e,t){let s=(Array.isArray(e)?e:[]).filter(o=>String(o?.question||"").trim()).map(o=>({question:String(o.question||"").trim().slice(0,500),asked_at:String(o.asked_at||""),payload:cg(o.payload)}));if(!s.length){q("\u6C92\u6709\u53EF\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\u7684\u5C0D\u8A71\u3002","warn");return}let a=null;try{a=await H.ragShareCreate({title:String(t||s[0]?.question||"").slice(0,200),turns:s})}catch{a=null}if(!a?.id){q("\u7121\u6CD5\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger",6e3);return}let n=rg(a.id);if(!await Ws(n)){q("\u7121\u6CD5\u8907\u88FD\u516C\u958B\u9023\u7D50\uFF0C\u8ACB\u78BA\u8A8D\u700F\u89BD\u5668\u526A\u8CBC\u7C3F\u6B0A\u9650\u3002","danger",6e3);return}q("\u5DF2\u8907\u88FD\u516C\u958B\u9023\u7D50","ok",7e3,{detail:"\u4EFB\u4F55\u64C1\u6709\u6B64\u9023\u7D50\u7684\u4EBA\u90FD\u53EF\u4EE5\u67E5\u770B\u9019\u6BB5\u5C0D\u8A71\u3002",actionLabel:"\u958B\u555F\u9023\u7D50",onAction:()=>{window.open(n,"_blank","noopener,noreferrer")}})}function lg(e,t){return Promise.race([e,new Promise((s,a)=>{window.setTimeout(()=>a(new Error("pipeline lookup timed out")),t)})])}async function dg(e){if(!e||e.pipeline_flow)return e;let t=String(e._client_request_id||e.request_id||"").trim();if(!t)return e;for(let s=0;s<3;s+=1){try{let a=await lg(H.performance({keyword:t},1,5),1800),n=(Array.isArray(a.rows)?a.rows:[]).find(i=>String(i.request_id||"")===t&&i.flow&&typeof i.flow=="object");if(n)return e.pipeline_flow=n.flow,e}catch{}s<2&&await new Promise(a=>window.setTimeout(a,250))}return e}function zl(e){return{status:e.status,answer:e.answer,answer_source:e.answer_source,notice:e.notice,citations:Array.isArray(e.citations)?e.citations:[],judgments:Array.isArray(e.judgments)?e.judgments:[],law_sources:Array.isArray(e.law_sources)?e.law_sources:[],matched_terms:Array.isArray(e.matched_terms)?e.matched_terms:[],law_answer:e.law_answer,law_framework:e.law_framework,llm_model:e.llm_model,embedding_model:e.embedding_model,duration_ms:e.duration_ms,show_sources:e.show_sources,pipeline_flow:e.pipeline_flow||null,test_run:e.test_run||null,request_id:e.request_id||"",feedback:e.feedback||null,feedback_sentiment:e.feedback_sentiment||"",partial:!1,streaming:!1}}var ug={"http.request":"FastAPI \u63A5\u6536\u8ACB\u6C42","http.response":"\u56DE\u50B3\u7D50\u679C\u7D66\u524D\u7AEF","rag.answer_question":"RAG \u4E3B\u6D41\u7A0B","rag.coverage":"PostgreSQL \u7D22\u5F15\u8986\u84CB\u6AA2\u67E5","rag.law_retrieval":"\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22","rag.law_lookup":"\u6BD4\u5C0D\u554F\u984C\u4E2D\u7684\u6CD5\u898F\uFF0F\u547D\u4EE4\u540D\u7A31","rag.law_content":"\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u689D\u6587","rag.qdrant_precheck":"Qdrant collection \u6AA2\u67E5","rag.search":"RAG \u6AA2\u7D22","rag.embed_query":"llama-server embedding \u67E5\u8A62\u5411\u91CF","rag.qdrant_search":"Qdrant \u5411\u91CF\u641C\u5C0B","rag.fetch_documents":"PostgreSQL \u8B80\u53D6\u5224\u6C7A","rag.postgres_fetch":"PostgreSQL \u5224\u6C7A\u67E5\u8A62","rag.build_citations":"\u6574\u7406\u5F15\u7528\u8207\u5224\u6C7A\u7247\u6BB5","rag.extract_excerpt":"\u64F7\u53D6\u76F8\u95DC\u7247\u6BB5","rag.llm":"LLM \u56DE\u7B54\u751F\u6210","rag.llm_request":"llama-server LLM \u751F\u6210","rag.validate_citations":"\u9A57\u8B49\u5F15\u7528\u7DE8\u865F","rag.test_mode":"\u6E2C\u8A66\u6A21\u5F0F\u591A\u6A21\u578B\u6D41\u7A0B","rag.preview_fallback":"\u6CD5\u898F\u9810\u89BD\u964D\u7D1A"};function pg(e){let t=String(e?.name||""),s=e?.params||{},a=String(s.model||s.embedding_model||"").trim();return t==="rag.llm_request"?`llama-server run ${a||"LLM"}`:t==="rag.llm"?`LLM \u56DE\u7B54\u751F\u6210${a?` \xB7 ${a}`:""}`:t==="rag.embed_query"?`llama-server embedding \u67E5\u8A62\u5411\u91CF${a?` \xB7 ${a}`:""}`:ug[t]||t||"backend step"}function Ul(e){return[e?.module,e?.function,e?.name].filter(Boolean).join(" \xB7 ")}function Gl(e){let t=Number(e);return Number.isFinite(t)?`${d(Math.max(0,Math.round(t)))} ms`:"\u2014"}function oo(e,t){if(!e)return;e.classList.toggle("is-open",t);let s=e.querySelector("#rag-process-body"),a=e.querySelector(".rag-process-toggle");s&&(s.hidden=!t),a&&(a.setAttribute("aria-expanded",String(t)),a.title=t?"\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B":"\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B")}function mg(){return`<div class="rag-process is-open" id="rag-process">
    <div class="rag-process-control">
      <button type="button" class="rag-process-toggle" id="rag-process-toggle"
        aria-expanded="true" aria-controls="rag-process-body" title="\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B">
        <span class="rag-process-toggle-label-collapsed">\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        <span class="rag-process-toggle-label-expanded">\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        ${g("chevronDown",11)}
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
  </div>`}function sd(e){let t=e?.pipeline_flow&&typeof e.pipeline_flow=="object"?e.pipeline_flow:null;if(!t)return"";let s=Da(t,{serverDurationMs:Number(e.duration_ms)||0,embedded:!0});if(!s)return"";let a=Array.isArray(t.decisions)?t.decisions.length:0;return`<div class="rag-process is-complete" id="rag-process">
    <div class="rag-process-control">
      <button type="button" class="rag-process-toggle" id="rag-process-toggle"
        aria-expanded="false" aria-controls="rag-process-body" title="\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B">
        <span class="rag-process-toggle-label-collapsed">\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        <span class="rag-process-toggle-label-expanded">\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        ${g("chevronDown",11)}
      </button>
      <span class="rag-process-summary" id="rag-process-summary">\u5B8C\u6210 \xB7 ${a} \u6C7A\u7B56</span>
    </div>
    <div class="rag-process-body" id="rag-process-body" hidden>${s}</div>
  </div>`}function gg(e){let t=e.querySelector("#rag-process"),s=t?.querySelector("#rag-process-list"),a=t?.querySelector("#rag-process-summary"),n=performance.now(),i=new Map,o=(b,p,m)=>{let y=b.querySelector(p);y&&(y.textContent=m)},c=b=>{if(b.failed){o(b.element,".rag-process-meta","\u5931\u6557");return}if(b.hasChildren){o(b.element,".rag-process-meta","");return}o(b.element,".rag-process-meta",Gl(b.durationMs))},l=b=>{let p=b-1,m=[...i.values()].reverse();for(let y of m){if(p<0)break;y.depth<=p&&(y.hasChildren||(y.hasChildren=!0,y.element.dataset.hasChildren="true",y.finished&&c(y)),p=y.depth-1)}},u=b=>{if(!s)return null;let p=String(b?.seq??`step-${i.size+1}`),m=i.get(p);if(!m){let y=Math.max(0,Math.min(6,Number(b?.depth)||0));l(y);let _=document.createElement("div");_.className="rag-process-item is-running",_.dataset.processKey=p,_.style.setProperty("--depth",String(y)),_.innerHTML=`<span class="rag-process-dot"></span>
        <span class="rag-process-label"></span>
        <span class="rag-process-meta">\u57F7\u884C\u4E2D\u2026</span>`,s.appendChild(_),m={element:_,depth:y,hasChildren:!1,finished:!1,failed:!1,durationMs:0},i.set(p,m)}return o(m.element,".rag-process-label",pg(b)),m.element.title=Ul(b),m};return{step:b=>{let p=b?.segment;if(!p)return;let m=u(p);if(m){if(b.type==="segment_start"){m.element.classList.add("is-running"),o(m.element,".rag-process-meta","\u57F7\u884C\u4E2D\u2026");return}if(b.type==="segment_end"){let y=p.status==="error";m.element.classList.remove("is-running"),m.element.classList.toggle("is-error",y),m.finished=!0,m.failed=y,m.durationMs=Number(p.duration_ms)||0,c(m),m.element.title=[Ul(p),y&&p.error||""].filter(Boolean).join(" \xB7 ")}}},finish:(b=!0,p=null)=>{if(!t)return"";t.querySelectorAll(".rag-process-item.is-running").forEach(L=>{L.classList.remove("is-running");let M=L.dataset.hasChildren==="true";o(L,".rag-process-meta",M?"":b?"\u5B8C\u6210":"\u4E2D\u65B7")});let m=s?.children.length||i.size,y=Gl(Math.max(0,performance.now()-n)),_=b&&p?.pipeline_flow&&typeof p.pipeline_flow=="object"?p.pipeline_flow:null;if(a&&(a.textContent=b?`\u5B8C\u6210 \xB7 ${m} \u6B65 \xB7 ${y}`:`\u5931\u6557 \xB7 ${m} \u6B65`),_){let L=Da(_,{serverDurationMs:Number(p.duration_ms)||0,embedded:!0}),M=t.querySelector("#rag-process-body");L&&M&&(M.innerHTML=L)}return t.classList.add("is-complete"),oo(t,!1),t.outerHTML},collapse:()=>oo(t,!1)}}function Ql(e,t=!1){let s=t?"\u6E2C\u8A66\u6A21\u5F0F\uFF1A\u6B63\u5728\u4F9D\u5E8F\u57F7\u884C\u6240\u6709\u53EF\u7528 embedding \u8207 LLM \u6A21\u578B\uFF0C\u53EF\u80FD\u9700\u8981\u6578\u5206\u9418\u2026":"\u6B63\u5728\u4EE5\u5411\u91CF\u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5224\u6C7A\u7247\u6BB5\u4E26\u751F\u6210\u56DE\u7B54\uFF1B\u5FEB\u901F\u6A21\u5F0F\u901A\u5E38 2\u201310 \u79D2\u2026";return`<div class="answer-head">
      <div class="answer-head-left">${g("sparkles",16)}
        <span class="answer-head-title">\u6AA2\u7D22\u4E2D</span>
      </div>
      <div class="answer-head-meta"><span class="spinner"></span></div>
      ${t?"":mg()}
    </div>
    <div class="answer-body">
      <p class="answer-text">${s}\u300C${r(e)}\u300D</p>
      <div class="skeleton skeleton-line" style="margin-top:22px;width:92%"></div>
      <div class="skeleton skeleton-line" style="width:76%"></div>
      <div class="skeleton skeleton-line" style="width:84%"></div>
    </div>`}var Jl={\u96F6:0,"\u3007":0,\u4E00:1,\u4E8C:2,\u5169:2,\u4E09:3,\u56DB:4,\u4E94:5,\u516D:6,\u4E03:7,\u516B:8,\u4E5D:9},Vl={\u5341:10,\u767E:100,\u5343:1e3};function Wl(e){let t=String(e||"").trim();if(!t)return null;if(/^\d+$/.test(t))return Number(t);let s=0,a=0,n=!1;for(let i of t)Object.prototype.hasOwnProperty.call(Jl,i)?(a=Jl[i],n=!0):Object.prototype.hasOwnProperty.call(Vl,i)&&(s+=(a||1)*Vl[i],a=0,n=!0);return n?s+a:null}function ad(e){let t=String(e||"").replace(/\s+/g,"").replace(/^第/u,"");t=t.replace(/第[0-9〇零一二三四五六七八九十百千]+項(?:[、,，及或]?第[0-9〇零一二三四五六七八九十百千]+項)*$/u,""),t=t.replace(/條/g,"");let s=t,a="",n=t.match(/^(.*?)(?:之|-)([0-9〇零一二三四五六七八九十百千]+)$/u);n&&(s=n[1],a=n[2]);let i=Wl(s);if(i===null)return"";let o=a?Wl(a):null;return o?`${i}-${o}`:String(i)}function xr(e){return ad(e)}function uo(e,{lawKey:t="",sourceType:s="",label:a=""}={}){let n=String(e||"").trim();return n?`<button class="chip chip-action" type="button"
    data-action="open-law-source"
    data-law-key="${r(t||n)}"
    data-source-type="${r(s||"")}"
    title="\u9EDE\u64CA\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587"
    aria-label="\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587">${r(a||n)}</button>`:""}function fg(e){let t=String(e?.law_name||"").trim(),s=String(e?.article_no||"").replace(/\s+/g,"");if(!t||!s)return"";let a=(Array.isArray(e?.paragraphs)?e.paragraphs:[]).map(i=>String(i||"").trim()).filter(Boolean),n=`${t}${s}${a.join("\u3001")}`;return`<button class="chip chip-action" type="button"
    data-action="open-law-source"
    data-law-key="${r(t)}"
    data-source-type=""
    data-article-no="${r(s)}"
    title="\u9EDE\u64CA\u67E5\u770B ${r(n)} \u7684\u5B8C\u6574\u689D\u6587"
    aria-label="\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587">${r(n)}</button>`}function bg(e){let t=String(e?.citation_status||"");return t==="cited"?"\u7B54\u6848\u5F15\u7528":t==="provided_not_cited"?"\u5DF2\u63D0\u4F9B\u7D66\u6A21\u578B\uFF0C\u7B54\u6848\u672A\u5F15\u7528":t==="reference_only"||e?.used_for_generation===!1?"\u50C5\u4F9B\u53C3\u8003\uFF08\u672A\u9032\u5165\u751F\u6210 prompt\uFF09":e?.used_for_generation===!0?"\u5DF2\u63D0\u4F9B\u7D66\u6A21\u578B":""}function nd(e,t){let s=Number(e);return Number.isFinite(s)?s:t}function vg(e,t,s=new Map){let a=e.score===null||e.score===void 0?"":`\u76F8\u4F3C\u5EA6 ${Number(e.score).toFixed(4)}`,n=String(e.court||"").trim(),i=[n,a].filter(Boolean).map(m=>`<span>${r(m)}</span>`).join(""),o=[n,e.jdate,a].filter(Boolean).map(m=>`<span>${r(m)}</span>`).join(""),c=bg(e),l=c?`<span>${r(c)}</span>`:"",u=xg(e.law_citations,s,{interactive:!1}),v=(Array.isArray(e.matched_laws)?e.matched_laws:[]).slice(0,5).map(m=>`<span class="chip">${r(m)}</span>`).join(""),h=u||v?'<div class="citation-meta"><span>\u5224\u6C7A\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4</span></div>':"",b=e.jid?` data-action="open-parquet-judgment"
        data-jid="${r(e.jid)}"
        role="button"
        tabindex="0"
        aria-label="\u958B\u555F DB \u5132\u5B58\u539F\u6587\u5224\u6C7A ${r(e.jid)}"`:"",p=`
    <div class="citation-meta">${o||"<span>\u5224\u6C7A metadata</span>"}${l}</div>
    ${e.title?`<div class="citation-meta"><span>\u6848\u7531\uFF1A${r(e.title)}</span></div>`:""}
    ${h}
    ${u?`<div class="citation-law-rail">${u}</div>`:v?`<div class="chips" style="margin-top:6px">${v}</div>`:""}
    ${e.snippet?`<p class="citation-snippet">${r(e.snippet)}</p>`:""}
    ${e.jid?'<div class="citation-detail-foot">\u9EDE\u64CA\u5361\u7247\u958B\u555F\u539F\u6587\u5224\u6C7A</div>':""}`;return`<article class="citation citation-judgment">
    <span class="citation-index">[${nd(e.index,t+1)}]</span>
    <div class="citation-body">
      <div class="citation-head"${b}>
        <h4 class="citation-name">${r(e.jid||"\u672A\u77E5\u6848\u865F")}</h4>
        <div class="citation-meta">${i||"<span>\u5224\u6C7A metadata</span>"}</div>
      </div>
    </div>
    <div class="citation-detail" hidden>${p}</div>
  </article>`}function hg(e){let t=[e.court,e.jdate].filter(Boolean).map(n=>`<span>${r(n)}</span>`).join(""),s=[e.vector_score!==null&&e.vector_score!==void 0?`\u5411\u91CF ${Number(e.vector_score).toFixed(4)}`:"",e.rerank_score!==null&&e.rerank_score!==void 0?`rerank ${Number(e.rerank_score).toFixed(4)}`:""].filter(Boolean).map(n=>`<span>${r(n)}</span>`).join("");return`<article class="citation reference-judgment">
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
        ${s?`<div class="citation-meta">${s}</div>`:""}
      </div>
    </div>
  </article>`}function $g(e,t){let s=[e.law_level,e.law_category,e.article_count?`${d(e.article_count)} \u689D`:""].filter(Boolean).map(o=>`<span>${r(o)}</span>`).join(""),a=e.law_url?`<a class="citation-link" href="${r(Xt(e.law_url))}" target="_blank" rel="noopener noreferrer">\u4F86\u6E90${g("external",11)}</a>`:"",n=e.law_key||e.law_name||"",i=n?` data-action="open-law-source"
        data-law-key="${r(n)}"
        data-source-type=""
        role="button"
        tabindex="0"
        title="\u9EDE\u64CA\u958B\u555F\u6CD5\u898F\uFF0F\u547D\u4EE4\u539F\u59CB\u689D\u6587"
        aria-label="\u958B\u555F ${r(e.law_name||"\u6CD5\u898F")} \u539F\u59CB\u689D\u6587"`:"";return`<article class="citation">
    <span class="citation-index">${String(nd(e.index,t+1)).padStart(2,"0")}</span>
    <div class="citation-body"${i}>
      <h4 class="citation-name">${r(e.law_name||"\u672A\u547D\u540D\u6CD5\u898F")}</h4>
      <div class="citation-meta">${s||"<span>\u6CD5\u898F metadata</span>"}</div>
      ${e.snippet?`<p class="citation-snippet">${r(e.snippet)}</p>`:""}
    </div>
    ${a}
  </article>`}function yg(e,t=150){let s=String(e||"").replace(/\s+/g," ").trim();return s?s.length>t?`${s.slice(0,t)}\u2026`:s:""}function wg(e,t){return!Array.isArray(e)||!e.length?`<p class="answer-text">${r(t)}</p>`:`<div class="law-answer-list">${e.map(s=>{let a=s.law_key||"",n=s.source_type||"",i=s.law_name||"\u672A\u547D\u540D\u6CD5\u898F",o=s.source_label||(n==="order"?"\u547D\u4EE4":"\u6CD5\u898F"),c=Number(s.article_count||0),l=s.index!=null?`<span class="law-answer-index">[${r(String(s.index))}]</span>`:"",u=a?`<button class="law-answer-law" type="button"
            data-action="open-law-source"
            data-law-key="${r(a)}"
            data-source-type="${r(n)}"
            title="\u9EDE\u64CA\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587"
            aria-label="\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587">${r(i)}</button>`:`<strong>${r(i)}</strong>`,v=Array.isArray(s.articles)?s.articles:[],h=v.length?`<div class="law-answer-articles-label">\u76F8\u95DC\u689D\u6587</div>
          <div class="law-answer-articles">${v.map(b=>{let p=String(b.article_no||"").trim(),m=yg(b.article_content);return!a||!p?`<div class="law-answer-article is-static">
                  <span class="law-answer-article-no">${r(p||"\u689D\u6587")}</span>
                  <span class="law-answer-article-text">${r(m)}</span>
                </div>`:`<button class="law-answer-article" type="button"
                data-action="open-law-source"
                data-law-key="${r(a)}"
                data-source-type="${r(n)}"
                data-article-no="${r(p)}"
                title="\u9EDE\u64CA\u67E5\u770B ${r(p)} \u7684\u5B8C\u6574\u5167\u5BB9"
                aria-label="\u958B\u555F ${r(i)} ${r(p)} \u7684\u5B8C\u6574\u689D\u6587">
                <span class="law-answer-article-no">${r(p)}</span>
                <span class="law-answer-article-text">${r(m)}</span>
              </button>`}).join("")}</div>`:"";return`<div class="law-answer-source">
        <div class="law-answer-source-head">
          ${u}
          <span class="law-answer-source-meta">\uFF08${r(o)}\uFF0C${d(c)} \u689D\uFF09</span>
          ${l}
        </div>
        ${h}
      </div>`}).join("")}</div>`}function qr(e){let t=String(e||"").trim();return t?ad(t)||t:""}function _g(e){let t=new Set,s=[],a=i=>{let o=String(i?.article_no||"").trim();if(!o)return;let c=qr(o);!c||t.has(c)||(t.add(c),s.push({article_no:o,article_content:String(i?.article_content||"").trim()}))};a(e?.first_article);let n=String(e?.zhi_example||"").trim();return n&&a({article_no:n}),a(e?.last_article),s}function kg(e){let t=String(e.law_key||""),s=String(e.law_name||"\u672A\u547D\u540D\u6CD5\u898F").trim(),a=String(e.source_type||""),n=e.index!==null&&e.index!==void 0?`<span class="law-rail-index">[${r(String(e.index))}]</span>`:"",i=t?`<button class="law-rail-name" type="button"
        data-action="open-law-source"
        data-law-key="${r(t)}"
        data-source-type="${r(a)}"
        aria-label="\u958B\u555F ${r(s)} \u7684\u5B8C\u6574\u689D\u6587">${r(s)}</button>`:`<span class="law-rail-name">${r(s)}</span>`,o=Array.isArray(e.articles)?e.articles:[],l=(o.length?o:_g(e)).map(u=>{let v=String(u.article_no||"").trim();if(!v)return"";let h=qr(v);if(!t)return`<span class="law-rail-article is-static">${r(h)}</span>`;let b=String(u.article_content||"").trim(),p=b?`data-law-tip="${r(b)}"`:'data-law-tip-fetch="1"';return`<button class="law-rail-article" type="button"
        data-action="open-law-source"
        data-law-key="${r(t)}"
        data-source-type="${r(a)}"
        data-article-no="${r(v)}"
        data-law-tip-title="${r(`${s} \xB7 \u7B2C ${h} \u689D`)}"
        ${p}
        aria-label="\u67E5\u770B ${r(s)} \u7B2C ${r(h)} \u689D\u5B8C\u6574\u5167\u5BB9">${r(h)}</button>`}).filter(Boolean).join("");return l?`<div class="law-rail-source">
    <div class="law-rail-source-head">
      <span class="law-rail-label">${i}${n}<span class="law-rail-colon" aria-hidden="true">\uFF1A</span></span>
      <span class="law-rail-articles">${l}</span>
    </div>
  </div>`:""}function Kl(e){let t=(Array.isArray(e)?e:[]).map(s=>kg(s)).filter(Boolean).join("");return t?`<div class="law-rail-list">${t}</div>`:""}function Sg(e){let t=new Map;return(Array.isArray(e)?e:[]).forEach(s=>{let a=String(s?.law_name||"").trim(),n=String(s?.law_key||""),i=String(s?.source_type||"");(Array.isArray(s?.articles)?s.articles:[]).forEach(o=>{let c=String(o?.article_no||"").trim(),l=qr(c),u=String(o?.article_content||"").trim();!a||!l||!u||t.set(`${a}|${l}`,{articleNo:c,content:u,lawKey:n,sourceType:i})})}),t}function xg(e,t,{interactive:s=!0}={}){if(!Array.isArray(e)||!e.length)return"";let a=new Map;return e.forEach(i=>{let o=String(i?.law_name||"").trim(),c=String(i?.article_no||"").replace(/\s+/g,""),l=qr(c);if(!o||!l)return;let u=a.get(o);u||(u=new Map,a.set(o,u)),u.has(l)||u.set(l,{articleNo:c,shortNo:l})}),a.size?`<div class="law-rail-list">${[...a.entries()].map(([i,o])=>{let c=[...o.values()].map(({shortNo:u})=>{if(!s)return`<span class="law-rail-article is-static">${r(u)}</span>`;let v=t?.get(`${i}|${u}`),h=v?.lawKey||i,b=v?.sourceType||"",p=v?.content||"",m=p?`data-law-tip="${r(p)}"`:'data-law-tip-fetch="1"';return`<button class="law-rail-article" type="button"
            data-action="open-law-source"
            data-law-key="${r(h)}"
            data-source-type="${r(b)}"
            data-article-no="\u7B2C${r(u)}\u689D"
            data-law-tip-title="${r(`${i} \xB7 \u7B2C ${u} \u689D`)}"
            ${m}
            aria-label="\u67E5\u770B ${r(i)} \u7B2C ${r(u)} \u689D\u5B8C\u6574\u5167\u5BB9">${r(u)}</button>`}).join("");return`<div class="law-rail-source">
        <div class="law-rail-source-head">
          <span class="law-rail-label">${s?`<button class="law-rail-name" type="button"
            data-action="open-law-source"
            data-law-key="${r(i)}"
            aria-label="\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587">${r(i)}</button>`:`<span class="law-rail-name is-static">${r(i)}</span>`}<span class="law-rail-colon" aria-hidden="true">\uFF1A</span></span>
          <span class="law-rail-articles">${c}</span>
        </div>
      </div>`}).join("")}</div>`:""}function Ag(e,t){if(!Array.isArray(e)||!e.length)return"";let s=new Map((Array.isArray(t)?t:[]).map(a=>[String(a.law_name||""),a]));return`<div class="answer-section-label" style="margin-top:18px">
      <span>\u547D\u4E2D\u8A5E\u5F59</span>
    </div>
    <div class="chips">${e.map(a=>{let n=s.get(String(a));return n?.law_key?uo(a,{lawKey:n.law_key,sourceType:n.source_type||""}):`<span class="chip">${r(a)}</span>`}).join("")}</div>`}function qg(e){let t=String(e||"");return t==="operational"?"is-ok":t==="standby"?"is-idle":"is-down"}function Lg(e){let t=String(e||"");return t==="operational"?"":t==="standby"?"\u5099\u63F4":t==="disabled"?"\u505C\u7528":t==="not_configured"?"\u672A\u8A2D\u5B9A":"\u96E2\u7DDA"}function io(e,{fallback:t=!1}={}){if(!e)return`<span class="rag-model-cell is-empty">
      <span class="rag-model-state is-idle" aria-hidden="true"></span>
      <span class="rag-model-name">\u672A\u8A2D\u5B9A</span>
    </span>`;let s=String(e.label||"").trim()||[e.host,e.model].filter(Boolean).join(":"),a=String(e.status||""),n=!["operational","standby"].includes(a),i=t&&!n?"\u5099\u63F4":Lg(a),o=n?"is-down":qg(a),c=[s,e.url,i].filter(Boolean).join(" \xB7 ");return`<span class="rag-model-cell" title="${r(c)}">
    <span class="rag-model-state ${o}" aria-hidden="true"></span>
    <span class="rag-model-name">${r(s)}</span>
    ${i?`<span class="rag-model-note">${r(i)}</span>`:""}
  </span>`}function Mg(e,t){let s=Array.isArray(e)?e:[],a=[{kind:"chat",label:"Chat"},{kind:"embedding",label:"Embedding"},{kind:"rerank",label:"Rerank"}],n=new Map(s.map(o=>[String(o.kind||""),o])),i=a.map(o=>{let c=n.get(o.kind)||o;return`<tr>
        <td class="rag-model-kind">${r(c.label||o.label)}</td>
        <td>${io(c.active)}</td>
        <td>${io(c.default)}</td>
        <td>${io(c.fallback,{fallback:!0})}</td>
      </tr>`}).join("");return`<div class="rag-model-strip">
    <div class="rag-model-strip-head">
      <span class="rag-model-strip-title">${g("layers",13)} Models</span>
      <button class="btn btn-ghost btn-sm rag-model-refresh" type="button"
        data-rag-action="refresh-models"
        ${t?"disabled":""}>
        ${g("refresh",12)}<span>${t?"\u6AA2\u67E5\u4E2D\u2026":"\u91CD\u65B0\u6AA2\u67E5"}</span>
      </button>
    </div>
    <table class="rag-model-table">
      <thead><tr><th>\u6A21\u578B</th><th>\u4F7F\u7528\u4E2D</th><th>Default x570</th><th>Fallback mbp</th></tr></thead>
      <tbody>${i}</tbody>
    </table>
  </div>`}function Ar({tone:e,title:t,text:s,modelSummary:a=[],refreshing:n=!1,expanded:i=!1}){let o=e==="ok"?"is-ok":e==="warn"?"is-warn":"is-info",c=e==="ok"?"check":e==="warn"?"alert":"info",l=e==="ok"?"badge-ok":e==="warn"?"badge-warn":"badge-info";return`<section class="rag-mode-card ${o}${i?" is-expanded":""}">
    <div class="rag-mode-head" role="button" tabindex="0" aria-expanded="${i}">
      <span class="rag-mode-icon" aria-hidden="true">${g(c,14)}</span>
      <div class="rag-mode-copy">
        <strong>${r(t)}</strong>
        <p>${r(s)}</p>
      </div>
      <span class="badge ${l}">3 \u500B\u6A21\u578B</span>
      <span class="rag-mode-chevron" aria-hidden="true">${g("chevronDown",14)}</span>
    </div>
    ${Mg(a,n)}
  </section>`}function rd(e,t=""){let s=Array.isArray(e.citations)?e.citations:[],a=Array.isArray(e.judgments)?e.judgments:[],n=Array.isArray(e.reference_judgments)?e.reference_judgments:[],i=Array.isArray(e.law_sources)?e.law_sources:[],o=e.retrieval||{},c=Array.isArray(e.matched_terms)?e.matched_terms:[],l=e.status||"preview",u=!!e.partial,v=!!e.streaming,h=!!e.rerank_degraded,b=!!e.show_sources||!u,p=e.answer_source==="structured",m=String(e.law_answer||"").trim(),y=e.law_framework||null,_=Array.isArray(y?.rows)?y.rows:[],L=Array.isArray(y?.sources)?y.sources:[],M=_.length>0,w=!!m&&!p&&!M,D=w&&i.length>0,Q=Sg(i),N=a.filter(re=>re.used_for_generation===!0).length,ne=a.some(re=>re.used_for_generation!==void 0),ce=a.length?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u5224\u6C7A \xB7 ${a.length} \u7B46${ne?`\uFF08${N} \u7B46\u9032\u5165 prompt\uFF09`:""}</span>
        <span>vector retrieval \xB7 [\u7DE8\u865F] \u5C0D\u61C9\u56DE\u7B54\u5F15\u7528</span>
      </div>
      <div class="citation-list">${a.map((re,R)=>vg(re,R,Q)).join("")}</div>`:"",ee=o.judgment_limit_applied&&n.length?`<div class="reference-judgment-note">
          <span>\u672C\u984C\u4F9D\u984C\u610F\u4E3B\u8981\u8A62\u554F\u6CD5\u898F\u898F\u5B9A\uFF0C\u6545\u5224\u6C7A\u50C5\u986F\u793A ${a.length} \u7B46\u4F5C\u70BA\u53C3\u8003\u3002\u53E6\u6709 ${n.length} \u7B46\u76F8\u95DC\u5224\u6C7A\uFF08${n.some(re=>re.rerank_score!==null&&re.rerank_score!==void 0)?"\u4F9D rerank \u5206\u6578\u6392\u5E8F":"\u4F9D\u6AA2\u7D22\u5206\u6578\u6392\u5E8F"}\uFF09\uFF0C</span>
          <details class="reference-judgments">
            <summary><span class="reference-judgments-toggle-closed">\u5C55\u958B\u67E5\u770B</span><span class="reference-judgments-toggle-open">\u6536\u5408\u67E5\u770B</span></summary>
            <div class="citation-list reference-judgment-list">${n.map(re=>hg(re)).join("")}</div>
          </details>
        </div>`:"",P=i.length&&!w?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4 \xB7 ${i.length} \u7B46</span>
        <span>\u9EDE\u64CA\u689D\u865F\u67E5\u770B\u5B8C\u6574\u689D\u6587</span>
      </div>
      ${Kl(i)}`:"",S=!a.length&&s.length?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u6CD5\u898F \xB7 ${s.length} \u7B46</span>
        <span>metadata match</span>
      </div>
      <div class="citation-list">${s.map((re,R)=>$g(re,R)).join("")}</div>`:"",C=D?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u7D50\u679C</span>
        <span>${i.length} \u7B46\u4F86\u6E90 \xB7 \u9EDE\u64CA\u689D\u865F\u770B\u5168\u6587</span>
      </div>
      ${Kl(i)}`:"",J="",O="",oe=b||u&&i.length>0?[D?C:"",b&&!D?P:"",b?ce:"",b?ee:"",b?S:""].filter(Boolean).join(""):"";oe?O=`<aside class="rag-answer-sources" aria-label="\u5F15\u7528\u4F86\u6E90">${oe}</aside>`:!u&&!w&&!M&&(J=`<div class="answer-divider"></div>
      ${pt({iconName:"file",title:"\u6C92\u6709\u53EF\u5F15\u7528\u7684\u4F86\u6E90",text:l==="retrieval_only"?"\u76EE\u524D\u5DF2\u5EFA\u7ACB\u7684\u5411\u91CF\u7D22\u5F15\u4E2D\u6C92\u6709\u8DB3\u5920\u76F8\u4F3C\u7684\u5224\u6C7A\uFF0C\u4E5F\u6C92\u6709\u53EF\u5C0D\u61C9\u7684\u6CD5\u898F\u6216\u547D\u4EE4\u3002\u7CFB\u7D71\u4E0D\u6703\u5728\u6C92\u6709\u4F86\u6E90\u6642\u751F\u6210\u7B54\u6848\u3002":"\u5411\u91CF\u7D22\u5F15\u6216 LLM \u5C1A\u672A\u5C31\u7DD2\uFF0C\u4E14\u554F\u984C\u4E2D\u6C92\u6709\u53EF\u76F4\u63A5\u5C0D\u61C9\u7684\u73FE\u884C\u6CD5\u898F\u540D\u7A31\u3002"})}`);let le=Ag(c,i),B=e.test_run,be=String(e.llm_model||B?.primary_model||"").trim(),ue=String(e.embedding_model||"").trim(),Ee=[be?`LLM\uFF1A${be}`:"",ue?`Embedding\uFF1A${ue}`:""].filter(Boolean).join(" \xB7 "),Ie=v||e.answer_source==="llm"?"LLM \u7D9C\u5408\u56DE\u7B54":"\u6AA2\u7D22\u7D50\u679C\u6458\u8981",Ne=M?`<div class="answer-block law-framework-block">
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
              ${_.map(re=>`<tr>
                    <td>${r(re.law_name||"\u2014")}</td>
                    <td class="cell-number">${r(re.article_no||"\u2014")}</td>
                    <td>${r(re.focus||"\u2014")}</td>
                  </tr>`).join("")}
            </tbody>
          </table>
        </div>
        ${L.length?`<div class="law-framework-sources">
                <span>\u6CD5\u898F\u4F86\u6E90</span>
                ${L.map(re=>{let R=String(re?.law_name||re||"").trim(),F=re&&re.index!==null&&re.index!==void 0?` [${r(re.index)}]`:"";return uo(R,{label:`${R}${F}`})}).join("")}
              </div>`:""}
      </div>`:"",Ue=e.answer_source==="llm"&&be?`<span class="answer-model" title="${r(Ee)}">${g("brain",11)}${r(be)}</span>`:p?`<span class="answer-model" title="\u7531 PostgreSQL metadata\u3001Parquet \u689D\u6587\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u76F4\u63A5\u6574\u7406">${g("database",11)}\u6CD5\u898F\u8CC7\u6599\u5EAB</span>`:"",ke=v?`${be||"LLM"} \xB7 \u751F\u6210\u4E2D`:Ue?be||"structured":"retrieval",k=B?`<div class="test-run-summary">
        <div class="test-run-summary-head">
          <span class="badge badge-warn">\u6E2C\u8A66\u6A21\u5F0F</span>
          ${De(B.status)}
          <span class="mono">${r(B.run_id||"")}</span>
        </div>
        <div class="test-run-summary-body">
          <span>Embedding ${Number(B.models?.embedding?.length||0)} \u500B</span>
          <span>LLM ${Number(B.models?.llm?.length||0)} \u500B</span>
          <span>\u4E3B\u56DE\u7B54 ${r(B.primary_model||"\u2014")}</span>
          <span>${Number(B.total_ms||0)} ms</span>
          <a href="#/performance">\u67E5\u770B\u6E2C\u8A66 Flow</a>
        </div>
      </div>`:"",E=String(e.answer||"").trim()||(v?"\u6B63\u5728\u751F\u6210\u56DE\u7B54\u2026":u?"\u6B63\u5728\u6AA2\u7D22\u5224\u6C7A\u4E26\u751F\u6210 LLM \u56DE\u7B54\u2026":"\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u56DE\u7B54\u3002"),K=v?" data-partial-answer":"",pe=v?" is-streaming":"";return`<div class="rag-answer-main">${Ne}
      ${w&&!D?`<div class="answer-block law-answer-block">
              <div class="answer-block-head">
                <span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u7D50\u679C</span>
                <span>\u6CD5\u898F\u8CC7\u6599\u5EAB</span>
              </div>
              <div class="law-answer-content">${wg([],m)}</div>
            </div>`:""}
      <div class="answer-block">
        ${w||M?`<div class="answer-block-head">
                <span>${r(Ie)}</span>
                <span>${r(ke)}</span>
              </div>`:""}
        <p class="answer-text${pe}"${K}>${r(E)}</p>
      </div>
      ${t}
      ${h?'<div class="answer-notice" data-rerank-degraded="true">\u6392\u5E8F\u7CBE\u7C21\u6A21\u5F0F\uFF1A\u672C\u6B21\u90E8\u5206 rerank \u903E\u6642\u6216\u964D\u7D1A\uFF0C\u4F86\u6E90\u53EF\u80FD\u4EE5\u5411\u91CF\u9806\u5E8F\u986F\u793A\u3002</div>':""}
      ${e.notice?`<div class="answer-notice">${r(e.notice)}</div>`:""}
      ${k}
      ${le}
      ${J}</div>${O}`}function Yl(e,t,s=""){let a=t.status||"preview",n=a==="operational"?"\u5B8C\u6210":a==="retrieval_only"?"\u50C5\u6AA2\u7D22\u7D50\u679C":a==="preview"?"\u6CD5\u898F\u9810\u89BD":a==="unavailable"||a==="not_configured"?"\u8CC7\u6599\u4E0D\u53EF\u7528":a==="degraded"?"\u964D\u7D1A":"\u5B8C\u6210",i=t.test_run,o=String(t.llm_model||i?.primary_model||"").trim(),c=String(t.embedding_model||"").trim(),l=[o?`LLM\uFF1A${o}`:"",c?`Embedding\uFF1A${c}`:""].filter(Boolean).join(" \xB7 "),u=t.answer_source==="structured",v=s||sd(t),h=t.answer_source==="llm"&&o?`<span class="answer-model" title="${r(l)}">${g("brain",11)}${r(o)}</span>`:u?`<span class="answer-model" title="\u7531 PostgreSQL metadata\u3001Parquet \u689D\u6587\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u76F4\u63A5\u6574\u7406">${g("database",11)}\u6CD5\u898F\u8CC7\u6599\u5EAB</span>`:"";return`<div class="answer-head">
      <div class="answer-head-left">${g("sparkles",16)}
        <span class="answer-head-title">\u6AA2\u7D22\u7D50\u679C</span>
      </div>
      <div class="answer-head-meta">
        ${De(a,n)}
        <span>${Number(t.duration_ms||0)} ms</span>
        ${h}
      </div>
      ${v}
    </div>
    <div class="answer-body">${rd(t,td(e,t))}</div>`}function Tg(e,t="",s=""){return`<div class="answer-head">
      <div class="answer-head-left">${g("alert",16)}
        <span class="answer-head-title">\u7121\u6CD5\u5B8C\u6210\u6AA2\u7D22</span>
      </div>
      ${t}
    </div>
    <div class="answer-body">
      ${Fe({tone:"danger",title:"\u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      ${s?td(s):""}
    </div>`}function Eg(e){let t=Array.isArray(e.turns)?e.turns:[],s=t.length?t[t.length-1].payload||{}:e.payload||{},a=Array.isArray(s.citations)?s.citations.length:0,n=Array.isArray(s.judgments)?s.judgments.length:0,i=Array.isArray(s.law_sources)?s.law_sources.length:0;return a+n+i}function jg(e,t,s,a=null){let n=e.id??s,i=Eg(e),o=t.get(String(e.project_id||"")),c=Array.isArray(e.turns)?e.turns:[],l=e.updated_at||e.created_at,u=a!=null&&String(a)===String(n);return`<div class="rag-history-item${e.pinned?" is-pinned":""}${u?" is-active":""}">
    <button class="rag-history-open" type="button" data-history-open data-history-id="${r(String(n))}">
      <span class="history-question">${r(e.title||"\u672A\u547D\u540D\u63D0\u554F")}</span>
      <span class="history-meta">
        <span>${r(sn(l))}</span>
        ${o?`<span>\xB7 ${r(o.name)}</span>`:""}
        <span>\xB7 ${i?`${i} \u7B46\u4F86\u6E90`:"\u7121\u5F15\u7528"}</span>
        ${c.length>1?`<span>\xB7 ${c.length} \u8F2A</span>`:""}
      </span>
    </button>
    <div class="rag-history-actions">
      <button class="rag-history-pin${e.pinned?" is-pinned":""}" type="button"
        data-rag-action="toggle-pin" data-history-id="${r(String(n))}"
        data-tooltip="${e.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078"}"
        aria-label="${e.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078\u6B64\u9805\u76EE"}"
        aria-pressed="${e.pinned?"true":"false"}">${g("pin",14)}</button>
      <button class="rag-history-more" type="button"
        data-rag-action="open-history-menu" data-history-id="${r(String(n))}"
        title="\u66F4\u591A\u64CD\u4F5C" aria-label="\u66F4\u591A\u64CD\u4F5C" aria-haspopup="menu" aria-expanded="false">${g("more",14)}</button>
    </div>
  </div>`}function Xl(e,t,s){let a=new Map;for(let i of t){let o=String(i.project_id||"");o&&a.set(o,(a.get(o)||0)+1)}let n=[`<button class="rag-project${s?"":" is-active"}" type="button" data-rag-action="select-project" data-project-id="" aria-pressed="${s?"false":"true"}">
      <span class="rag-project-name">${g("grid",13)}<span>\u5168\u90E8</span></span>
      <span class="rag-project-count">${t.length}</span>
    </button>`];for(let i of e){let o=String(i.id),c=a.get(o)||0;n.push(`<button class="rag-project${s===o?" is-active":""}" type="button" data-rag-action="select-project" data-project-id="${r(o)}" aria-pressed="${s===o?"true":"false"}">
      <span class="rag-project-name">${g("folder",13)}<span>${r(i.name)}</span></span>
      <span class="rag-project-count">${c}</span>
    </button>`)}return e.length||n.push('<div class="rag-library-empty">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\u3002</div>'),n.push(`<div class="rag-project-add-wrap">
    <button class="rag-project-add" type="button" data-rag-action="show-project-form">${g("plus",13)}<span>\u5EFA\u7ACB\u5C08\u6848</span></button>
    <form class="rag-project-form" data-rag-form="project" hidden>
      <input class="input" type="text" name="project_name" maxlength="60" placeholder="\u5C08\u6848\u540D\u7A31" aria-label="\u5C08\u6848\u540D\u7A31" autocomplete="off" />
      <div class="rag-project-form-actions">
        <button class="btn btn-primary btn-sm" type="submit">\u5EFA\u7ACB</button>
        <button class="btn btn-ghost btn-sm" type="button" data-rag-action="cancel-project">\u53D6\u6D88</button>
      </div>
    </form>
  </div>`),n.join("")}async function Ng(e){let t=og();t&&!t.token&&ao();let s=new WeakMap,a=!1,n=[],i=!1,o=[],c=!1,l="",u=8,v="",h=0,b=null,p=null,m=[],y=!1,_=!1,L={embedding:[],llm:[]},M=null,w=null,D=!1,Q=!1;e.innerHTML=`<section class="page rag-page">
    <div class="rag-layout">
      <aside class="rag-library" aria-label="\u5C0D\u8A71\u5EAB">
        <button class="rag-new-chat" type="button" data-rag-action="new-chat">
          <span class="rag-new-chat-mark">${g("plus",16)}</span>
          <span class="rag-new-chat-copy"><strong>\u65B0\u5C0D\u8A71</strong><small>\u958B\u59CB\u65B0\u7684\u6CD5\u5F8B\u6AA2\u7D22</small></span>
        </button>
        <div class="rag-library-context" id="rag-library-context" hidden></div>
        <section class="rag-library-section" data-rag-section="pinned">
          <button class="rag-library-head" type="button" data-rag-toggle="pinned" aria-expanded="true">
            <span class="rag-library-title">${g("pin",13)}\u5DF2\u91D8\u9078</span>
            <span class="rag-library-count" id="rag-pinned-count">0</span>
            ${g("chevronDown",12,"rag-library-chevron")}
          </button>
          <div class="rag-library-body" id="rag-pinned-body">
            <div class="rag-library-empty">\u5C1A\u7121\u91D8\u9078\u9805\u76EE\u3002</div>
          </div>
        </section>
        <section class="rag-library-section" data-rag-section="projects">
          <button class="rag-library-head" type="button" data-rag-toggle="projects" aria-expanded="true">
            <span class="rag-library-title">${g("folder",13)}\u5C08\u6848</span>
            <span class="rag-library-count" id="rag-projects-count">0</span>
            ${g("chevronDown",12,"rag-library-chevron")}
          </button>
          <div class="rag-library-body" id="rag-projects-body"></div>
        </section>
        <section class="rag-library-section rag-library-recent">
          <div class="rag-library-head is-static">
            <span class="rag-library-title">${g("history",13)}\u6700\u8FD1\u9805\u76EE <span class="rag-library-count" id="rag-recent-count">0</span></span>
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
              data-workspace-action="friend-share">${g("gift",14)}<span>\u5206\u4EAB\u7D66\u670B\u53CB</span></a>
            <button class="rag-workspace-icon" type="button" data-workspace-action="menu"
              aria-haspopup="menu" aria-expanded="false" aria-controls="rag-workspace-menu"
              title="\u66F4\u591A\u5C0D\u8A71\u64CD\u4F5C" aria-label="\u66F4\u591A\u5C0D\u8A71\u64CD\u4F5C">${g("more",16)}</button>
            <button class="rag-workspace-icon" type="button" data-workspace-action="share"
              title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${g("share",16)}</button>
          </div>
          <div class="rag-history-menu rag-workspace-menu" id="rag-workspace-menu" role="menu" hidden></div>
        </div>
        <header class="rag-hero rag-hero-compact">
      <div id="rag-mode-notice">${Fe({tone:"info",title:"RAG \u670D\u52D9\u72C0\u614B\u6AA2\u67E5\u4E2D",text:"\u6B63\u5728\u78BA\u8A8D Qdrant\u3001Embedding \u8207 LLM \u72C0\u614B\uFF1B\u6240\u6709\u56DE\u7B54\u90FD\u6703\u6A19\u793A\u53EF\u56DE\u6EAF\u7684\u4F86\u6E90\u3002"})}</div>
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
            ${g("sparkles",16)}<span>\u958B\u59CB\u6AA2\u7D22</span>
          </button>
        </div>
      </form>
      <div class="example-chips" id="example-chips" aria-label="\u7BC4\u4F8B\u554F\u984C">
        ${ag.map(f=>`<button class="example-chip" type="button" data-question="${r(f)}">${r(f)}</button>`).join("")}
      </div>
    </header>

    <section class="rag-conversation" id="rag-conversation" aria-live="polite">
      <div class="rag-turns" id="rag-turns">
        ${so()}
      </div>
      <div class="rag-composer-dock" id="rag-composer-dock" hidden>
        <form class="rag-followup" id="rag-followup-form" hidden>
          <label class="sr-only" for="rag-followup-question">\u7E7C\u7E8C\u63D0\u554F</label>
          <textarea class="rag-followup-input" id="rag-followup-question" name="question" rows="1"
            maxlength="500" placeholder="\u7E7C\u7E8C\u554F\u4E0B\u4E00\u500B\u554F\u984C\u2026 Enter \u9001\u51FA \xB7 Shift + Enter \u63DB\u884C" aria-label="\u7E7C\u7E8C\u63D0\u554F"></textarea>
          <div class="rag-followup-actions">
            <button class="btn btn-primary" type="submit" id="rag-followup-submit">
              ${g("sparkles",15)}<span>\u7E7C\u7E8C\u6AA2\u7D22</span>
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
  </section>`;let N=e.querySelector("#rag-form"),ne=e.querySelector("#rag-question"),ce=e.querySelector("#rag-submit"),ee=e.querySelector(".rag-page");ee.classList.toggle("is-shared-view",!!t);let P=e.querySelector(".rag-workspace-toolbar"),S=e.querySelector(".rag-workspace-title"),C=e.querySelector("#rag-workspace-menu"),J=e.querySelector('[data-workspace-action="menu"]'),O=e.querySelector("#rag-turns"),z=e.querySelector("#rag-composer-dock"),oe=e.querySelector("#rag-followup-form"),le=e.querySelector("#rag-followup-question"),B=e.querySelector("#rag-followup-submit"),be=e.querySelector("#rag-history"),ue=e.querySelector("#rag-storage-note"),Ee=e.querySelector("#rag-clear-history"),Ie=e.querySelector(".rag-library"),Ne=e.querySelector("#rag-pinned-body"),Ue=e.querySelector("#rag-projects-body"),ke=e.querySelector("#rag-pinned-count"),k=e.querySelector("#rag-projects-count"),A=e.querySelector("#rag-recent-count"),E=e.querySelector("#rag-library-context"),K=e.querySelector("#rag-test-mode"),pe=e.querySelector("#rag-test-flow"),re=e.querySelector("#rag-history-menu"),R=e.querySelector("#rag-judgment-dialog"),F=e.querySelector("#rag-law-dialog"),G=e.querySelector("#rag-mode-notice"),se=document.getElementById("app-sidebar-library"),Y=!!(se&&Ie);Y&&(se.replaceChildren(Ie),document.body.classList.add("rag-sidebar-active"));let W=()=>{document.documentElement.classList.toggle("dialog-open",!!e.querySelector("dialog[open]"))};R?.addEventListener("close",W),F?.addEventListener("close",W);let ve=null,ge=null,Ve,nt=null,tt=null,yt=()=>{try{if(window.crypto?.randomUUID)return window.crypto.randomUUID();let f=new Uint8Array(16);window.crypto.getRandomValues(f),f[6]=f[6]&15|64,f[8]=f[8]&63|128;let x=Array.from(f,j=>j.toString(16).padStart(2,"0")).join("");return`${x.slice(0,8)}-${x.slice(8,12)}-${x.slice(12,16)}-${x.slice(16,20)}-${x.slice(20)}`}catch{return""}},he=()=>{ne.style.height="auto",ne.style.height=`${Math.min(ne.scrollHeight,220)}px`},We=()=>{le.style.height="auto",le.style.height=`${Math.min(le.scrollHeight,160)}px`},lt=f=>{if(!f)return;f.style.height="auto";let x=220;f.style.height=`${Math.min(f.scrollHeight,x)}px`,f.style.overflowY=f.scrollHeight>x?"auto":"hidden"},it=f=>{y=!!f,ee.classList.toggle("has-conversation",y)},dt=()=>{y&&(z.hidden=!1,oe.hidden=!1,We())},$e=()=>{z.hidden=!0,oe.hidden=!0},Te=null,Ge=0,He=null,Ut=0,wt=new Map,kt=()=>(Te?.isConnected||(Te=document.createElement("div"),Te.className="law-rail-tip",Te.setAttribute("role","tooltip"),Te.hidden=!0,Te.innerHTML=`<div class="law-rail-tip-head"></div>
      <div class="law-rail-tip-body"></div>
      <div class="law-rail-tip-foot">\u5167\u5BB9\u8F03\u9577 \xB7 \u9EDE\u64CA\u689D\u865F\u67E5\u770B\u5B8C\u6574\u689D\u6587</div>`,document.body.appendChild(Te)),Te),St=()=>{Ge&&(window.clearTimeout(Ge),Ge=0),Ut+=1,He=null,Te&&!Te.hidden&&(Te.hidden=!0)},I=f=>{if(!Te||Te.hidden)return;let x=f.getBoundingClientRect(),j=Te.getBoundingClientRect(),Z=9,fe=8,Ce=x.left;Ce=Math.max(fe,Math.min(Ce,window.innerWidth-j.width-fe));let Pe=x.top-j.height-Z;Pe<fe&&(Pe=x.bottom+Z),Pe=Math.max(fe,Math.min(Pe,window.innerHeight-j.height-fe)),Te.style.left=`${Math.round(Ce)}px`,Te.style.top=`${Math.round(Pe)}px`},U=(f,x,{loading:j=!1}={})=>{let Z=kt();Z.querySelector(".law-rail-tip-head").textContent=f.dataset.lawTipTitle||"";let fe=Z.querySelector(".law-rail-tip-body");fe.textContent=x||"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002",Z.classList.remove("is-truncated"),Z.hidden=!1;let Ce=!j&&fe.scrollHeight>fe.clientHeight+1;Z.classList.toggle("is-truncated",Ce),I(f)},V=async f=>{let x=String(f.dataset.lawKey||"").trim(),j=String(f.dataset.sourceType||"").trim(),Z=String(f.dataset.articleNo||"").trim();if(!x||!Z){U(f,"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002");return}let fe=`${x}|${j}|${Z}`,Ce=wt.get(fe);if(Ce){U(f,Ce);return}let Pe=++Ut;U(f,"\u8B80\u53D6\u689D\u6587\u4E2D\u2026",{loading:!0});try{let je=await H.lawDetail(x,j,"",Z);if(a)return;let rt=xr(Z),at=Array.isArray(je.articles)?je.articles:[],Et=at.find(Ms=>xr(Ms.article_no)===rt)||at[0],ht=String(Et?.article_content||"").trim()||"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002";if(wt.set(fe,ht),He!==f||Pe!==Ut)return;U(f,ht)}catch{if(a||He!==f||Pe!==Ut)return;U(f,"\u7121\u6CD5\u8B80\u53D6\u689D\u6587\u5167\u5BB9\u3002")}},ae=f=>{if(Ge=0,!(!f.isConnected||He!==f)){if(f.hasAttribute("data-law-tip")){U(f,f.dataset.lawTip||"");return}if(f.hasAttribute("data-law-tip-fetch")){V(f);return}U(f,"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002")}};e.addEventListener("pointerover",f=>{let x=f.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");if(!x){He&&!He.contains(f.target)&&St();return}x!==He&&(St(),He=x,Ge=window.setTimeout(()=>{He===x&&ae(x)},100))}),e.addEventListener("pointerout",f=>{let x=f.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");if(!x)return;let j=f.relatedTarget;j instanceof Node&&x.contains(j)||St()}),e.addEventListener("focusin",f=>{let x=f.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");x&&(St(),He=x,ae(x))}),e.addEventListener("focusout",St),e.addEventListener("click",f=>{f.target.closest?.(".law-rail-article, .law-rail-name")&&St()});let ie=null,ye=0,Le=null,et=()=>(ie?.isConnected||(ie=document.createElement("div"),ie.className="citation-detail-tip",ie.setAttribute("role","tooltip"),ie.hidden=!0,ie.innerHTML=`<div class="citation-detail-tip-head"></div>
      <div class="citation-detail-tip-body"></div>`,document.body.appendChild(ie)),ie),Be=()=>{ye&&(window.clearTimeout(ye),ye=0),Le=null,ie&&!ie.hidden&&(ie.hidden=!0)},ze=f=>{if(!ie||ie.hidden)return;let x=f.getBoundingClientRect(),j=ie.getBoundingClientRect(),Z=9,fe=8,Ce=x.right-j.width;Ce=Math.max(fe,Math.min(Ce,window.innerWidth-j.width-fe));let Pe=x.bottom+Z;Pe+j.height>window.innerHeight-fe&&(Pe=x.top-j.height-Z),Pe=Math.max(fe,Math.min(Pe,window.innerHeight-j.height-fe)),ie.style.left=`${Math.round(Ce)}px`,ie.style.top=`${Math.round(Pe)}px`},st=f=>{if(ye=0,!f.isConnected||Le!==f)return;let x=f.querySelector(".citation-detail");if(!x)return;let j=et();j.querySelector(".citation-detail-tip-head").textContent=f.querySelector(".citation-name")?.textContent?.trim()||"\u5224\u6C7A\u8A73\u60C5",j.querySelector(".citation-detail-tip-body").innerHTML=x.innerHTML,j.hidden=!1,ze(f)};e.addEventListener("pointerover",f=>{let x=f.target.closest?.(".citation-judgment");if(!x){Le&&!Le.contains(f.target)&&Be();return}x!==Le&&(Be(),Le=x,ye=window.setTimeout(()=>{Le===x&&st(x)},100))}),e.addEventListener("pointerout",f=>{let x=f.target.closest?.(".citation-judgment");if(!x)return;let j=f.relatedTarget;j instanceof Node&&x.contains(j)||Be()}),e.addEventListener("focusin",f=>{let x=f.target.closest?.(".citation-judgment");x&&(Be(),Le=x,st(x))}),e.addEventListener("focusout",f=>{let x=f.target.closest?.(".citation-judgment");if(!x)return;let j=f.relatedTarget;j instanceof Node&&x.contains(j)||Be()}),e.addEventListener("click",f=>{f.target.closest?.(".citation-judgment")&&Be()});let ut=()=>{St(),Be()};window.addEventListener("scroll",ut,{capture:!0,passive:!0}),window.addEventListener("resize",ut);let Ye=()=>{re.hidden&&!tt||(re.hidden=!0,re.innerHTML="",tt&&tt.setAttribute("aria-expanded","false"),nt=null,tt=null)},Ma=(f,x)=>{let j=O.querySelector(".rag-empty-answer");j&&j.remove(),O.insertAdjacentHTML("beforeend",Hl(f,x,{complete:!1}));let Z=O.lastElementChild,fe=Z?.querySelector("[data-rag-answer]");return window.requestAnimationFrame(()=>{Z?.scrollIntoView({behavior:"smooth",block:"start"})}),{turnElement:Z,answerElement:fe}},oa=(f,x)=>{let j=f?.querySelector(".rag-user-bubble");j&&(j.textContent=x),f?.querySelectorAll("[data-rag-question-action], [data-rag-answer-action]").forEach(Z=>{Z.dataset.question=x})},Wr=f=>{let x=s.get(f)||{};return{payload:x,requestId:String(x.request_id||"").trim(),token:String(x.feedback?.token||"").trim()}},Ln=f=>{if(!f)return;f.dataset.feedbackSentiment="unsatisfied";let x=s.get(f);x&&(x.feedback_sentiment="unsatisfied");let j=Array.from(O.querySelectorAll(".rag-turn")).indexOf(f);j>=0&&m[j]?.payload&&(m[j].payload.feedback_sentiment="unsatisfied"),b&&ta(b,{turns:m,updated_at:new Date().toISOString()});let Z=f.querySelector('[data-rag-answer-action="feedback"]');if(Z){Z.classList.add("is-selected");let fe=Z.querySelector("small");fe&&(fe.textContent="\u5DF2\u9001\u51FA\u610F\u898B")}},Qa=async(f,{sentiment:x,reasons:j=[],comment:Z="",userAnswer:fe="",feedbackScope:Ce="turn"})=>{let{requestId:Pe,token:je}=Wr(f);if(!Pe||!je)return q("\u9019\u5247\u56DE\u7B54\u5DF2\u8D85\u904E\u53EF\u56DE\u994B\u671F\u9650\u3002","warn"),!1;try{return await H.ragFeedbackCreate({request_id:Pe,feedback_token:je,sentiment:x,reasons:j,comment:Z,user_answer:fe,feedback_scope:Ce}),Ln(f),q("\u5DF2\u9001\u51FA\u610F\u898B\u56DE\u994B\uFF0C\u8B1D\u8B1D\u3002","ok",4200),!0}catch(rt){return rt.status===410?q("\u6B64\u56DE\u7B54\u5DF2\u8D85\u904E\u56DE\u994B\u671F\u9650\u3002","warn",5200):rt.status===409?q("\u6B64\u56DE\u994B\u5DF2\u8D85\u904E 15 \u5206\u9418\u4FEE\u6539\u671F\u9650\u3002","warn",5200):q(rt.message||"\u610F\u898B\u56DE\u994B\u9001\u51FA\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger"),!1}},hs=(f,x="")=>{let j=f?.querySelector("[data-rag-opinion-error]");j&&(j.hidden=!x,j.textContent=x)},xt=f=>{if(!f)return;f.hidden=!0;let j=f.closest(".rag-turn")?.querySelector('[data-rag-answer-action="feedback"]');j?.setAttribute("aria-expanded","false"),j?.classList.remove("is-open")},ca=(f=null)=>{O.querySelectorAll("[data-rag-opinion-panel]").forEach(x=>{x!==f&&xt(x)})},Kr=f=>{if(!f||a)return;let x=f.querySelector("[data-rag-opinion-panel]");if(!x)return;let j=x.hidden;ca(x),x.hidden=!j;let Z=f.querySelector('[data-rag-answer-action="feedback"]');Z?.setAttribute("aria-expanded",String(j)),Z?.classList.toggle("is-open",j),j&&window.requestAnimationFrame(()=>{lt(x.querySelector(".rag-opinion-comment")),x.querySelector('input[name="opinion_reason"]')?.focus({preventScroll:!0})})},Mn=async f=>{let x=f.target.closest?.("[data-rag-opinion-form]");if(!x)return;f.preventDefault();let j=x.closest("[data-rag-opinion-panel]"),Z=x.closest(".rag-turn");if(!j||!Z)return;let fe=Array.from(x.querySelectorAll('input[name="opinion_reason"]:checked')).map(rt=>rt.value),Ce=String(x.elements.comment?.value||"").trim();if(!fe.length){hs(x,"\u8ACB\u81F3\u5C11\u9078\u4E00\u500B\u610F\u898B\u9078\u9805\u3002"),x.querySelector('input[name="opinion_reason"]')?.focus();return}if(fe.includes("suggested_answer")&&!Ce){hs(x,"\u8ACB\u5728\u8F38\u5165\u6846\u5BEB\u4E0B\u5EFA\u8B70\u7684\u65B0\u7B54\u6848\u3002"),x.elements.comment?.focus();return}hs(x,"");let Pe=x.querySelector("[data-rag-opinion-submit]");qe(Pe,!0,"\u9001\u51FA\u4E2D\u2026");let je=await Qa(Z,{sentiment:"unsatisfied",reasons:fe,comment:Ce,userAnswer:fe.includes("suggested_answer")?Ce:"",feedbackScope:"turn"});qe(Pe,!1),je&&(x.reset(),lt(x.querySelector(".rag-opinion-comment")),xt(j))};O.addEventListener("click",f=>{let x=f.target.closest('[data-rag-opinion-action="close"]');x&&(f.preventDefault(),xt(x.closest("[data-rag-opinion-panel]")))}),O.addEventListener("submit",f=>{Mn(f)}),O.addEventListener("input",f=>{let x=f.target.closest?.(".rag-opinion-comment");x&&lt(x)}),O.addEventListener("change",f=>{let x=f.target.closest?.("[data-rag-opinion-form]");x&&hs(x,"")});let Ta=()=>{O.innerHTML=m.length?m.map(x=>Hl(x.question,Yl(x.question,x.payload||{},""))).join(""):so(),Array.from(O.querySelectorAll(".rag-turn")).forEach((x,j)=>{let Z=m[j]?.payload;Z&&s.set(x,Z)})},ts=async f=>{try{let x=await H.ragShareGet(f);if(a)return!1;let j=(Array.isArray(x?.turns)?x.turns:[]).map(Z=>({question:String(Z?.question||"").trim().slice(0,500),asked_at:String(Z?.asked_at||""),payload:Z?.payload&&typeof Z.payload=="object"?Z.payload:{}})).filter(Z=>Z.question);if(!j.length)throw new Error("\u5206\u4EAB\u5167\u5BB9\u662F\u7A7A\u7684\u3002");return b=null,p=null,m=j,v=j[j.length-1]?.question||"",it(!0),Ta(),dt(),Mt(),qe(ce,!1),qe(B,!1),ao({keepToken:!0,token:f}),window.scrollTo({top:0,behavior:"auto"}),q("\u5DF2\u8F09\u5165\u5206\u4EAB\u7684\u5C0D\u8A71\u3002","ok",3200),!0}catch{return ao(),a||q("\u5206\u4EAB\u9023\u7D50\u5DF2\u5931\u6548\u6216\u7121\u6CD5\u8F09\u5165\u3002","warn",5200),!1}},Yr=(f,x)=>{let j=Array.from(O.querySelectorAll(".rag-turn")),Z=j.indexOf(f),fe=Z>=0?Z+1:j.length,Ce=[];for(let Pe=0;Pe<fe;Pe+=1){let je=j[Pe],rt=m[Pe],at=String(rt?.question||je?.querySelector(".rag-user-bubble")?.textContent||"").trim();if(!at)continue;let Et=rt?.payload||s.get(je)||(Pe===Z?{status:"operational",answer:no(je),answer_source:"shared"}:{});Ce.push({question:at,asked_at:rt?.asked_at||"",payload:Et})}return!Ce.length&&x&&Ce.push({question:x,asked_at:"",payload:{status:"operational",answer:no(f),answer_source:"shared"}}),Ce},Xr=f=>{let x=Array.isArray(f.turns)?f.turns:[];return x.length?(we(),h+=1,Ls(),ls(null),b=f.id??null,p=f.server_conversation_id||null,m=x.map(j=>({...j})),v=m[m.length-1]?.question||"",S&&(S.textContent=f.title||"RAG \u6AA2\u7D22"),it(!0),Ta(),dt(),Mt(),qe(ce,!1),qe(B,!1),window.setTimeout(()=>{oe.scrollIntoView({behavior:"smooth",block:"end"})},50),!0):!1},Mt=()=>{if(a)return;if(Ye(),!i){be.innerHTML='<div class="rag-library-empty">\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u4E2D\u2026</div>',Ne.innerHTML='<div class="rag-library-empty">\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u4E2D\u2026</div>',ke.textContent="0",A.textContent="0",c&&(Ue.innerHTML=Xl(o,[],l));return}let f=o.find(je=>String(je.id)===l)||null;l&&!f&&(l="");let x=new Map(o.map(je=>[String(je.id),je])),j=n.filter(je=>!!je.pinned),Z=n.filter(je=>!je.pinned),fe=l?Z.filter(je=>String(je.project_id||"")===l):Z,Ce=fe.slice(0,u),Pe=(je,rt)=>jg(je,x,rt,b);Ne.innerHTML=j.length?j.map(Pe).join(""):'<div class="rag-library-empty">\u5C1A\u7121\u91D8\u9078\u9805\u76EE\u3002\u5C07\u6700\u8FD1\u9805\u76EE\u91D8\u9078\u5F8C\u6703\u986F\u793A\u5728\u9019\u88E1\u3002</div>',Ue.innerHTML=Xl(o,n,l),be.innerHTML=Ce.length?Ce.map(Pe).join(""):`<div class="rag-library-empty">${l?"\u9019\u500B\u5C08\u6848\u9084\u6C92\u6709\u672A\u91D8\u9078\u7684\u9805\u76EE\u3002":j.length?"\u6700\u8FD1\u7684\u9805\u76EE\u90FD\u5DF2\u91D8\u9078\u3002":"\u5C1A\u7121\u63D0\u554F\u7D00\u9304\u3002\u9001\u51FA\u7B2C\u4E00\u500B\u554F\u984C\u5F8C\u6703\u4FDD\u5B58\u5728\u6B64\u700F\u89BD\u5668\u3002"}</div>`,fe.length>u&&be.insertAdjacentHTML("beforeend",`<button class="rag-library-more" type="button" data-rag-action="more-recent">\u986F\u793A\u66F4\u591A \xB7 ${d(fe.length-u)} \u7B46</button>`),ke.textContent=String(j.length),k.textContent=String(o.length),A.textContent=String(fe.length),f?(E.hidden=!1,E.innerHTML=`<span>${g("folder",12)}<strong>${r(f.name)}</strong></span><button type="button" data-rag-action="clear-project" title="\u8FD4\u56DE\u5168\u90E8\u9805\u76EE" aria-label="\u8FD4\u56DE\u5168\u90E8\u9805\u76EE">${g("x",12)}</button>`):(E.hidden=!0,E.innerHTML="")},Zr=async()=>{try{let f=await sa("rag.projects",[]);o=Array.isArray(f)?f.map(x=>({id:String(x?.id||""),name:String(x?.name||"").trim()})).filter(x=>x.id&&x.name):[]}catch{o=[]}c=!0,a||Mt()},Ja=f=>{l=String(f||""),u=8,Mt()},Va=()=>{let f=Ue.querySelector('[data-rag-form="project"]');f&&(f.hidden=!1,f.querySelector("input")?.focus())},Tn=()=>{let f=Ue.querySelector('[data-rag-form="project"]');f&&(f.hidden=!0,f.reset())},En=async f=>{let x=f.elements.project_name,j=String(x?.value||"").trim();if(!j){q("\u8ACB\u8F38\u5165\u5C08\u6848\u540D\u7A31\u3002","warn"),x?.focus();return}if(o.some(fe=>fe.name.toLowerCase()===j.toLowerCase())){q("\u5DF2\u6709\u540C\u540D\u5C08\u6848\u3002","warn"),x?.focus();return}let Z=typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`project-${Date.now()}-${Math.random().toString(16).slice(2)}`;o=[...o,{id:Z,name:j.slice(0,60),created_at:new Date().toISOString()}],l=Z,u=8,await mn("rag.projects",o),Mt(),q(`\u5DF2\u5EFA\u7ACB\u5C08\u6848\u300C${j}\u300D\u3002`,"ok")},Ea=async f=>{let x=n.find(fe=>String(fe.id)===String(f));if(!x)return;let j=!x.pinned;if(!await ta(x.id,{pinned:j})){q("\u7121\u6CD5\u66F4\u65B0\u91D8\u9078\u72C0\u614B\u3002","danger");return}x.pinned=j,Mt(),q(j?"\u5DF2\u91D8\u9078\u9805\u76EE\u3002":"\u5DF2\u53D6\u6D88\u91D8\u9078\u3002","ok")},Wa=()=>{we(),h+=1,Ls(),ls(null),v="",b=null,p=null,m=[],S&&(S.textContent="RAG \u6AA2\u7D22"),it(!1),$e(),O.innerHTML=so(),ne.value="",he(),le.value="",We(),qe(ce,!1),qe(B,!1),Mt(),R?.open&&R.close(),F?.open&&F.close(),ca(),ne.focus(),window.scrollTo({top:0,behavior:"smooth"})},Ka=f=>{if(!f||re.hidden)return;let x=f.getBoundingClientRect(),j=re.getBoundingClientRect(),Z=6,fe=x.bottom+Z;fe+j.height>window.innerHeight-8&&(fe=Math.max(8,x.top-j.height-Z));let Ce=x.right-j.width;Ce=Math.max(8,Math.min(Ce,window.innerWidth-j.width-8)),re.style.left=`${Math.round(Ce)}px`,re.style.top=`${Math.round(fe)}px`},$=f=>{re.innerHTML=`
      <button type="button" role="menuitem" data-menu-action="rename">${g("edit",13)}<span>\u91CD\u65B0\u547D\u540D</span></button>
      <button type="button" role="menuitem" data-menu-action="toggle-pin">${g("pin",13)}<span>${f.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078"}</span></button>
      <button type="button" role="menuitem" data-menu-action="share">${g("link",13)}<span>\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
      <button type="button" role="menuitem" data-menu-action="move">${g("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></button>
      <div class="rag-history-menu-divider"></div>
      <button class="is-danger" type="button" role="menuitem" data-menu-action="delete">${g("trash",13)}<span>\u522A\u9664</span></button>`},T=f=>{let x=String(f.project_id||""),j=[{id:"",name:"\u672A\u5206\u985E"},...o.map(Z=>({id:String(Z.id),name:Z.name}))];re.innerHTML=`
      <div class="rag-history-menu-head">${g("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></div>
      ${j.map(Z=>`<button type="button" role="menuitem"
            data-menu-action="assign-project" data-project-id="${r(Z.id)}">
            <span class="rag-history-menu-check">${x===Z.id?g("check",12):""}</span>
            <span>${r(Z.name)}</span>
          </button>`).join("")}
      ${o.length?"":'<div class="rag-history-menu-note">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\uFF0C\u53EF\u5148\u5F9E\u5DE6\u5074\u5EFA\u7ACB\u3002</div>'}
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-menu-action="back">${g("chevronLeft",13)}<span>\u8FD4\u56DE</span></button>`},X=(f,x)=>{let j=n.find(Z=>String(Z.id)===String(x));j&&(Ye(),nt=String(j.id),tt=f,$(j),re.hidden=!1,f.setAttribute("aria-expanded","true"),Ka(f))},Se=async f=>{let x=window.prompt("\u91CD\u65B0\u547D\u540D\u5C0D\u8A71",f.title||"");if(x===null)return;let j=x.trim();if(!j){q("\u540D\u7A31\u4E0D\u80FD\u7A7A\u767D\u3002","warn");return}if(j===f.title)return;if(!await ta(f.id,{title:j})){q("\u91CD\u65B0\u547D\u540D\u5931\u6557\u3002","danger");return}f.title=j,Mt(),q("\u5C0D\u8A71\u5DF2\u91CD\u65B0\u547D\u540D\u3002","ok")},Ae=async f=>{let x=(Array.isArray(f.turns)?f.turns:[]).map(j=>({question:String(j?.question||"").trim(),asked_at:String(j?.asked_at||""),payload:j?.payload&&typeof j.payload=="object"?j.payload:{}}));x.length||x.push({question:f.title||"\u672A\u547D\u540D\u5C0D\u8A71",asked_at:"",payload:{}}),await ro(x,f.title||"Judgment RAG \u5C0D\u8A71")},de=async f=>{if(!window.confirm(`\u522A\u9664\u5C0D\u8A71\u300C${f.title||"\u672A\u547D\u540D\u5C0D\u8A71"}\u300D\uFF1F\u6B64\u64CD\u4F5C\u7121\u6CD5\u5FA9\u539F\u3002`))return;if(!await Gc(f.id)){q("\u522A\u9664\u5931\u6557\u3002","danger");return}let j=b!==null&&String(b)===String(f.id);n=n.filter(Z=>String(Z.id)!==String(f.id)),j?Wa():Mt(),q("\u5C0D\u8A71\u5DF2\u522A\u9664\u3002","ok")},xe=async(f,x)=>{if(!await ta(f.id,{project_id:x})){q("\u79FB\u81F3\u5C08\u6848\u5931\u6557\u3002","danger");return}f.project_id=x;let Z=o.find(fe=>String(fe.id)===String(x));Mt(),q(Z?`\u5DF2\u79FB\u81F3\u5C08\u6848\u300C${Z.name}\u300D\u3002`:"\u5DF2\u79FB\u51FA\u5C08\u6848\u3002","ok")},me=()=>n.find(f=>b!==null&&String(f.id)===String(b))||null,we=()=>{C&&(C.hidden=!0,C.innerHTML="",J?.setAttribute("aria-expanded","false"))},Re=()=>{let f=me(),x=f?"":" disabled";C.innerHTML=`
      <button type="button" role="menuitem" data-workspace-menu-action="rename"${x}>${g("edit",13)}<span>\u91CD\u65B0\u547D\u540D</span></button>
      <button type="button" role="menuitem" data-workspace-menu-action="pin"${x}>${g("pin",13)}<span>${f?.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078\u5C0D\u8A71"}</span></button>
      <div class="rag-history-menu-divider"></div>
      <button class="is-danger" type="button" role="menuitem" data-workspace-menu-action="delete"${x}>${g("trash",13)}<span>\u522A\u9664</span></button>
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-workspace-menu-action="move"${x}>${g("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></button>
      ${f?"":'<div class="rag-history-menu-note">\u76EE\u524D\u6C92\u6709\u53EF\u7BA1\u7406\u7684\u5C0D\u8A71\u3002</div>'}`},Qe=f=>{let x=String(f.project_id||""),j=[{id:"",name:"\u672A\u5206\u985E"},...o.map(Z=>({id:String(Z.id),name:Z.name}))];C.innerHTML=`
      <div class="rag-history-menu-head">${g("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></div>
      ${j.map(Z=>`<button type="button" role="menuitem"
            data-workspace-menu-action="assign-project" data-project-id="${r(Z.id)}">
            <span class="rag-history-menu-check">${x===Z.id?g("check",12):""}</span>
            <span>${r(Z.name)}</span>
          </button>`).join("")}
      ${o.length?"":'<div class="rag-history-menu-note">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\uFF0C\u53EF\u5148\u5F9E\u5DE6\u5074\u5EFA\u7ACB\u3002</div>'}
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-workspace-menu-action="back">${g("chevronLeft",13)}<span>\u8FD4\u56DE</span></button>`},Je=()=>{Ye(),Re(),C.hidden=!1,J?.setAttribute("aria-expanded","true")},bt=async()=>{let f=me(),x=m.map(j=>({question:j.question,asked_at:j.asked_at||"",payload:j.payload||{}}));if(!x.length&&Array.isArray(f?.turns)&&(x=f.turns.map(j=>({...j}))),!x.length){q("\u76EE\u524D\u6C92\u6709\u53EF\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\u7684\u5C0D\u8A71\u3002","warn");return}await ro(x,f?.title||"Judgment RAG \u5C0D\u8A71")},As=async f=>{let x=f.target.closest("[data-menu-action]");if(!x)return;let j=n.find(fe=>String(fe.id)===nt);if(!j){Ye();return}let Z=x.dataset.menuAction;Z==="rename"?(Ye(),await Se(j)):Z==="toggle-pin"?(Ye(),await Ea(j.id)):Z==="share"?(Ye(),await Ae(j)):Z==="move"?(T(j),Ka(tt)):Z==="assign-project"?(Ye(),await xe(j,x.dataset.projectId||"")):Z==="back"?($(j),Ka(tt)):Z==="delete"&&(Ye(),await de(j))},qs=f=>{let x=typeof f.composedPath=="function"?f.composedPath():[];re.hidden||!(x.includes(re)||re.contains(f.target))&&!f.target.closest('[data-rag-action="open-history-menu"]')&&Ye(),C.hidden||!(x.includes(C)||C.contains(f.target))&&!f.target.closest('[data-workspace-action="menu"]')&&we()},vt=f=>{f.key==="Escape"&&(Ye(),we())},It=f=>{f.target instanceof Node&&re.contains(f.target)||(Ye(),C.hidden||we())},ss=async()=>{try{if(n=await lr({limit:120}),a)return;i=!0,Mt(),ue.textContent=un()==="indexeddb"?"\u6B77\u53F2\u6E05\u55AE\u53EA\u5B58\u5728\u6B64\u700F\u89BD\u5668\uFF1B\u9001\u51FA\u554F\u984C\u6642\u6703\u50B3\u9001\u5230\u4F3A\u670D\u5668\u7522\u751F\u7B54\u6848\u3002\u4F3A\u670D\u5668\u4FDD\u7559\u63D0\u554F\u8207\u56DE\u7B54\u5FEB\u7167 180 \u5929\u3001\u4F7F\u7528\u8005\u56DE\u994B 180 \u5929\u6216\u7D50\u6848\u5F8C 180 \u5929\u3001\u5B89\u5168\u7A3D\u6838\u4E8B\u4EF6 180 \u5929\uFF1B\u5099\u4EFD\u4F9D 90 \u5929\u8F2A\u66FF\u653F\u7B56\u7BA1\u7406\u3002":"\u700F\u89BD\u5668\u5132\u5B58\u4E0D\u53EF\u7528\uFF0C\u63D0\u554F\u7D00\u9304\u53EA\u4FDD\u7559\u5728\u672C\u6B21\u5DE5\u4F5C\u968E\u6BB5\u3002"}catch{if(a)return;n=[],i=!0,Mt(),be.innerHTML='<div class="rag-library-empty">\u7121\u6CD5\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u3002</div>'}},Rs=async(f,x,j,Z,{replaceIndex:fe=null}={})=>{let Ce=m,Pe=b,je={question:f,asked_at:new Date().toISOString(),payload:zl(x)};Number.isInteger(fe)&&fe>=0&&fe<=Ce.length?Ce[fe]=je:Ce.push(je);let rt=Array.isArray(x.citations)?x.citations:[],at=Array.isArray(x.judgments)?x.judgments:[],Et={question:f,status:x.status,citations:rt.map(Gt=>Gt.law_name),judgments:at.map(Gt=>Gt.jid)},gt=`${x.status||"preview"} \xB7 ${Ce.length} \u8F2A`,ht=new Date().toISOString(),Ms=Gt=>{Z===h&&(b=Gt)};if(Pe){if(!await ta(Pe,{turns:Ce,detail:gt,payload:Et,server_conversation_id:p||"",updated_at:ht})){let Is=await pn({kind:"rag",title:Ce[0]?.question||f,detail:gt,project_id:j,turns:Ce,payload:Et,updated_at:ht});await ta(Is,{server_conversation_id:p||""}),Ms(Is)}}else{let Gt=await pn({kind:"rag",title:Ce[0]?.question||f,detail:gt,project_id:j,turns:Ce,payload:Et,updated_at:ht});await ta(Gt,{server_conversation_id:p||""}),Ms(Gt)}await ss()},la=()=>{let f=e.querySelector("#rag-mode-notice");if(!f)return;if(ms()){f.innerHTML=Fe({tone:"info",title:"\u5C55\u793A\u6A21\u5F0F",text:"\u53EF\u76F4\u63A5\u8F38\u5165\u6CD5\u5F8B\u554F\u984C\uFF1B\u56DE\u7B54\u6703\u6A19\u793A\u53EF\u56DE\u6EAF\u7684\u6CD5\u898F\u8207\u5224\u6C7A\u5F15\u7528\u3002"});return}let x=Array.isArray(M?.model_summary)?M.model_summary:[];if(!M){if(!w)return;f.innerHTML=Ar({tone:"warn",title:"\u7121\u6CD5\u53D6\u5F97 RAG \u670D\u52D9\u72C0\u614B",text:w.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\uFF0C\u6216\u524D\u5F80\u7CFB\u7D71\u72C0\u614B\u9801\u67E5\u770B\u3002",modelSummary:x,refreshing:D,expanded:Q});return}let j=M.data||{},Z=(M.services||[]).find(Pe=>Pe.id==="rag"),fe=Number(j.judgment_indexed_count||0),Ce=Number(j.judgment_count||0);Z?.status==="operational"?f.innerHTML=Ar({tone:"ok",title:"\u6AA2\u7D22\u8207\u56DE\u7B54\u5C31\u7DD2",text:`Qdrant\u3001Embedding \u8207 LLM \u5747\u53EF\u4F7F\u7528\uFF1B\u76EE\u524D\u7D22\u5F15\u6DB5\u84CB ${d(fe)} / ${d(Ce)} \u7B46\u5224\u6C7A\u3002\u56DE\u7B54\u4E0D\u662F\u6CD5\u5F8B\u610F\u898B\u3002`,modelSummary:x,refreshing:D,expanded:Q}):Z?.status==="degraded"?f.innerHTML=Ar({tone:"warn",title:"\u90E8\u5206 AI \u5143\u4EF6\u672A\u5C31\u7DD2",text:Z.detail||"RAG \u6703\u964D\u7D1A\u70BA\u53EA\u986F\u793A\u6AA2\u7D22\u7D50\u679C\u3002",modelSummary:x,refreshing:D,expanded:Q}):f.innerHTML=Ar({tone:"info",title:"\u5411\u91CF\u7D22\u5F15\u5C1A\u672A\u5C31\u7DD2 \xB7 \u4E0D\u662F\u6CD5\u5F8B\u610F\u898B",text:Z?.detail||"\u8A2D\u5B9A QDRANT_URL\u3001EMBEDDING_URL \u8207 LLM_URL \u4E26\u57F7\u884C judgment-index-vectors \u5F8C\u5373\u53EF\u555F\u7528\u5224\u6C7A\u6AA2\u7D22\u3002",modelSummary:x,refreshing:D,expanded:Q})},da=async()=>{if(ms()){M=null,w=null,la();return}try{let f=await H.status();if(a)return;M=f,w=null}catch(f){if(a)return;M=null,w=f}la()},ua=async()=>{if(!D){D=!0,la();try{let f=await H.status();if(a)return;M=f,w=null,q("\u5DF2\u66F4\u65B0\u6A21\u578B\u72C0\u614B\u3002","ok",2500)}catch(f){q(f.message||"\u7121\u6CD5\u6AA2\u67E5\u6A21\u578B\u3002","danger",6e3)}finally{D=!1,a||la()}}},Us=()=>{if(!K)return;if(!_){K.innerHTML="";return}let f=Array.isArray(L.embedding)?L.embedding.length:0,x=Array.isArray(L.llm)?L.llm.length:0;K.innerHTML=Fe({tone:"warn",title:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F",text:`\u6BCF\u6B21\u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C ${f} \u500B embedding \u8207 ${x} \u500B LLM \u6A21\u578B\uFF0C\u4E14\u4E0D\u8A2D\u903E\u6642\u3002\u6E2C\u8A66 Flow \u6703\u5728\u9801\u9762\u4E0B\u65B9\u5373\u6642\u986F\u793A\uFF0C\u4E5F\u53EF\u5230 <a href="#/tests">\u7CFB\u7D71\u6E2C\u8A66</a> \u6216 <a href="#/performance">\u6548\u80FD\u5831\u8868</a> \u67E5\u770B\u6B77\u53F2\u3002`})},jn=async()=>{if(ms()){_=!1,Us();return}try{let f=await H.testMode();if(a)return;_=!!f.enabled,L=f.models||{embedding:[],llm:[]},Us()}catch{if(a)return;_=!1,Us()}},Ya=f=>{_=!!f.detail?.enabled,L=f.detail?.models||{embedding:[],llm:[]},Us()};window.addEventListener("judgment:test-mode",Ya);let ls=f=>{if(!pe)return;ge=f||null;let x=JSON.stringify(f?{run_id:f.run_id,status:f.status,progress:f.progress,total_ms:f.total_ms,stage:f.stage,answer:f.answer||"",steps:(f.steps||[]).map(j=>`${j.stage}:${j.model}:${j.status}:${j.progress}:${j.duration_ms}`)}:null);x!==Ve&&(Ve=x,pe.innerHTML=f?Ba(f,[],"",{showHistory:!1}):"")},Ls=()=>{ve&&(ve(),ve=null)},Xa=async(f=null)=>{if(!a)try{let x=f||await H.testRunCurrent();if(a)return;let j=x.run;j&&j.status==="running"&&ls(j)}catch{}},Za=()=>{a||ve||(Xa(),ve=Bt("test-runs",(f,x)=>Xa(x?.snapshot||null)))},Ke=async f=>{if(!f){ls(null);return}try{let x=await H.testRun(f);if(a)return;ls(x.run||null)}catch{a||q("\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF0C\u4F46\u7121\u6CD5\u8F09\u5165\u6E2C\u8A66 Flow\u3002","warn")}},Tt=async()=>{if(_)try{let f=await H.testRunCurrent();if(a)return;f.run?.status==="running"&&(ls(f.run),Za())}catch{}},ot=0,Kt=(f,x)=>`<div class="judgment-dialog-head">
    <div>
      <div class="eyebrow">DB ORIGINAL JUDGMENT</div>
      <h2>${r(f)}</h2>
    </div>
    <button class="judgment-dialog-close" type="button"
      data-action="close-parquet-judgment" aria-label="\u95DC\u9589">${g("x",14)}</button>
  </div>
  <div class="judgment-dialog-body">${x}</div>`,Pt=f=>{let x=(Array.isArray(f.citations)?f.citations:[]).map(Pe=>fg(Pe)).filter(Boolean).join(""),j=x||(Array.isArray(f.matched_laws)?f.matched_laws:[]).map(Pe=>uo(Pe)).join(""),Z=[f.court,f.jdate,f.title?`\u6848\u7531\uFF1A${f.title}`:"",f.full_text_length?`${d(f.full_text_length)} \u5B57`:"",f.citation_count?`\u5F15\u7528 ${d(f.citation_count)} \u7B46`:""].filter(Boolean).map(Pe=>`<span>${r(Pe)}</span>`).join(""),fe=f.parquet_generated_at?`DB \u5132\u5B58\u539F\u6587\uFF08\u539F\u59CB Parquet\uFF09\xB7 ${r(String(f.parquet_generated_at).replace("T"," ").slice(0,19))}`:"DB \u5132\u5B58\u539F\u6587",Ce=f.pdf_url?`<a class="btn btn-secondary btn-sm" href="${r(f.pdf_url)}" target="_blank" rel="noopener noreferrer">${g("external",13)}<span>\u53F8\u6CD5\u9662\u539F\u5224\u6C7A PDF</span></a>`:"";return Kt(f.jid||"\u5224\u6C7A\u5168\u6587",`<div class="judgment-dialog-meta">
        <span class="badge badge-info">${r(f.source==="parquet"?"DB \u5132\u5B58\u539F\u6587":"PostgreSQL")}</span>
        ${Z}
      </div>
      ${x?'<div class="citation-meta" style="margin-top:8px"><span>\u5224\u6C7A\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4</span></div>':""}
      ${j?`<div class="chips" style="margin:8px 0 10px">${j}</div>`:""}
      <div class="judgment-dialog-source">${fe}</div>
      <pre class="judgment-dialog-text">${r(f.full_text||"\u6B64\u5224\u6C7A\u6C92\u6709\u5168\u6587\u3002")}</pre>
      <div class="judgment-dialog-actions">
        ${Ce}
        <button class="btn btn-secondary btn-sm" type="button"
          data-action="close-parquet-judgment">\u8FD4\u56DE\u56DE\u7B54</button>
      </div>`)},At=async f=>{if(!R||!f)return;let x=++ot;R.open||R.showModal(),W(),R.innerHTML=Kt("\u8B80\u53D6\u5224\u6C7A\u4E2D\u2026",`<div class="judgment-dialog-loading">
        <span class="spinner"></span>
        <span>\u6B63\u5728\u5F9E DB \u5132\u5B58\u539F\u6587\u8B80\u53D6 ${r(f)}\u2026</span>
      </div>`);try{let j=await H.judgmentDetail(f,"parquet");if(a||x!==ot)return;R.innerHTML=Pt(j)}catch(j){if(a||x!==ot)return;R.innerHTML=Kt("\u7121\u6CD5\u8B80\u53D6 DB \u539F\u6587\u5224\u6C7A",`<div class="notice notice-danger">
          <div class="notice-body"><strong>\u8B80\u53D6\u5931\u6557</strong>
          <p>${r(j.message||"\u627E\u4E0D\u5230\u5224\u6C7A\u5168\u6587\u3002")}</p>
          <p class="muted">\u8ACB\u78BA\u8A8D\u5DF2\u57F7\u884C <span class="mono">uv run judgment-import-judgments --raw-only</span>\uFF0C\u4E14\u539F\u59CB Parquet \u5B58\u5728\u3002</p>
          </div>
        </div>
        <div class="judgment-dialog-actions">
          <button class="btn btn-secondary btn-sm" type="button"
            data-action="close-parquet-judgment">\u95DC\u9589</button>
        </div>`)}},ds=0,Yt=(f,x)=>`<div class="judgment-dialog-head">
    <div>
      <div class="eyebrow">LOCAL PARQUET LAW</div>
      <h2>${r(f)}</h2>
    </div>
    <button class="judgment-dialog-close" type="button"
      data-action="close-law-source" aria-label="\u95DC\u9589">${g("x",14)}</button>
  </div>
  <div class="judgment-dialog-body">${x}</div>`,as=(f,x="")=>{let j=String(f.selected_article_no||x||"").trim(),Z=!!j,fe=Array.isArray(f.articles)?f.articles:[],Ce=fe.map(rs=>{let tn=String(rs.article_content||"").trim();return tn?rs.article_type==="C"?`<div class="law-chapter">${r(tn)}</div>`:`<article class="law-article" data-article-no="${r(xr(rs.article_no))}">
          <div class="law-article-head">
            <span class="law-article-no">${r(rs.article_no||"\u689D\u6587")}</span>
          </div>
          <div class="law-article-text">${r(tn)}</div>
        </article>`:""}).join(""),Pe=(Array.isArray(f.warnings)?f.warnings:[]).map(rs=>r(rs)).join("<br />"),je=f.source_type==="order"?"\u547D\u4EE4":"\u6CD5\u898F",rt=f.meta?.articles_source,at=rt==="parquet"?"Parquet \u689D\u6587":rt==="postgresql"?"PostgreSQL \u689D\u6587":"\u689D\u6587\u672A\u63D0\u4F9B",Et=f.meta?.snapshot||"",gt=[f.law_level,f.law_category,f.article_count?`${d(f.article_count)} \u689D`:"",f.law_modified_date?`\u7570\u52D5 ${_s(f.law_modified_date)}`:""].filter(Boolean).map(rs=>`<span>${r(rs)}</span>`).join(""),ht=f.law_url?`<a class="btn btn-secondary btn-sm" href="${r(f.law_url)}" target="_blank" rel="noopener noreferrer">${g("external",13)}<span>\u4F86\u6E90\u7DB2\u7AD9</span></a>`:"",Ms=!Z&&f.law_histories?`<details class="law-dialog-history">
          <summary>\u6CD5\u898F\u6CBF\u9769</summary>
          <div>${r(f.law_histories)}</div>
        </details>`:"",Gt=Z?`<span class="badge badge-mono">${r(j)}</span>`:"",Is=!Z&&fe.length>1?`<div class="law-dialog-jump">
          <div class="law-article-jump">
            <input class="input law-article-jump-input law-jump-input"
              id="rag-law-article-jump" type="text" inputmode="numeric"
              autocomplete="off" placeholder="\u8DF3\u81F3\u7B2C\u5E7E\u689D" aria-label="\u8DF3\u81F3\u6307\u5B9A\u689D\u6587" />
            <button class="btn btn-secondary btn-sm" type="button"
              data-action="jump-law-article"
              data-jump-input="rag-law-article-jump">\u8DF3\u81F3\u689D\u6587</button>
          </div>
        </div>`:"",en=Z?`${f.law_name||f.law_key||"\u6CD5\u898F\uFF0F\u547D\u4EE4"} \xB7 ${j}`:f.law_name||f.law_key||"\u6CD5\u898F\uFF0F\u547D\u4EE4";return Yt(en,`<div class="judgment-dialog-meta">
        <span class="badge ${f.source_type==="order"?"badge-warn":"badge-info"}">${r(je)}</span>
        ${Gt}
        ${gt}
      </div>
      <div class="judgment-dialog-source">${r([at,Et].filter(Boolean).join(" \xB7 "))}</div>
      ${Pe?`<div class="law-dialog-warning">${Pe}</div>`:""}
      ${Ms}
      ${Is}
      <div class="law-dialog-articles">${Ce||`<div class="report-empty-inline">${Z?"\u9019\u689D\u689D\u6587\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002":"\u9019\u500B\u6CD5\u898F\uFF0F\u547D\u4EE4\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u689D\u6587\u3002"}</div>`}</div>
      <div class="judgment-dialog-actions">
        ${ht}
        <button class="btn btn-secondary btn-sm" type="button"
          data-action="close-law-source">\u8FD4\u56DE\u56DE\u7B54</button>
      </div>`)},ns=(f,x)=>{let j=f?.querySelector(`#${x}`),Z=xr(j?.value||"");if(!Z){q("\u8ACB\u8F38\u5165\u8981\u8DF3\u81F3\u7684\u689D\u865F\uFF0C\u4F8B\u5982 100 \u6216 \u7B2C100\u689D\u3002","warn"),j?.focus();return}let fe=[...f?.querySelectorAll("[data-article-no]")||[]].find(Ce=>Ce.dataset.articleNo===Z);if(!fe){q(`\u627E\u4E0D\u5230\u7B2C ${Z} \u689D\u3002`,"warn");return}fe.scrollIntoView({behavior:"instant",block:"center"}),fe.classList.add("is-jump-target"),window.setTimeout(()=>fe.classList.remove("is-jump-target"),2400)},Gs=async(f,x="",j="")=>{if(!F||!f)return;let Z=++ds;F.open||F.showModal(),W(),F.innerHTML=Yt(j?"\u8B80\u53D6\u6CD5\u898F\u689D\u6587\u4E2D\u2026":"\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u4E2D\u2026",`<div class="judgment-dialog-loading">
        <span class="spinner"></span>
        <span>\u6B63\u5728\u5F9E\u672C\u5730 Parquet \u8B80\u53D6 ${r([f,j].filter(Boolean).join(" \xB7 "))} \u7684\u539F\u59CB\u689D\u6587\u2026</span>
      </div>`);try{let fe=await H.lawDetail(f,x,"",j);if(a||Z!==ds)return;F.innerHTML=as(fe,j)}catch(fe){if(a||Z!==ds)return;F.innerHTML=Yt("\u7121\u6CD5\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u539F\u6587",`<div class="notice notice-danger">
          <div class="notice-body"><strong>\u8B80\u53D6\u5931\u6557</strong>
          <p>${r(fe.message||"\u627E\u4E0D\u5230\u689D\u6587\u5167\u5BB9\u3002")}</p>
          <p class="muted">\u8ACB\u78BA\u8A8D\u672C\u5730\u539F\u59CB\u6CD5\u898F Parquet \u5B58\u5728\uFF0C\u4E14 PostgreSQL metadata \u8207\u5176\u4E00\u81F4\u3002</p>
          </div>
        </div>
        <div class="judgment-dialog-actions">
          <button class="btn btn-secondary btn-sm" type="button"
            data-action="close-law-source">\u95DC\u9589</button>
        </div>`)}};F?.addEventListener("click",f=>{let x=f.target.closest('[data-action="jump-law-article"]');if(x){ns(F,x.dataset.jumpInput||"rag-law-article-jump");return}if(f.target.closest('[data-action="close-law-source"]')){F.close();return}let j=F.getBoundingClientRect();(f.clientX<j.left||f.clientX>j.right||f.clientY<j.top||f.clientY>j.bottom)&&F.close()}),F?.addEventListener("keydown",f=>{!f.target.matches(".law-jump-input")||f.key!=="Enter"||(f.preventDefault(),ns(F,f.target.id))}),R?.addEventListener("click",f=>{let x=f.target.closest('[data-action="open-law-source"]');if(x){Gs(x.dataset.lawKey||"",x.dataset.sourceType||"",x.dataset.articleNo||"");return}if(f.target.closest('[data-action="close-parquet-judgment"]')){R.close();return}let j=R.getBoundingClientRect();(f.clientX<j.left||f.clientX>j.right||f.clientY<j.top||f.clientY>j.bottom)&&R.close()}),O.addEventListener("click",f=>{let x=f.target.closest(".rag-process-toggle");if(x){let Z=x.closest(".rag-process"),fe=x.getAttribute("aria-expanded")==="true";oo(Z,!fe);return}let j=f.target.closest('[data-action="open-parquet-judgment"], [data-action="open-law-source"]');if(j){if(j.dataset.action==="open-law-source"){Gs(j.dataset.lawKey||"",j.dataset.sourceType||"",j.dataset.articleNo||"");return}At(j.dataset.jid||"")}}),O.addEventListener("keydown",f=>{if(f.key!=="Enter"&&f.key!==" ")return;let x=f.target.closest('[data-action="open-parquet-judgment"], [data-action="open-law-source"]');if(!(!x||x.closest("a, button"))){if(f.preventDefault(),x.dataset.action==="open-law-source"){Gs(x.dataset.lawKey||"",x.dataset.sourceType||"",x.dataset.articleNo||"");return}At(x.dataset.jid||"")}});let $s=async(f,{fresh:x=!1,source:j="hero",replaceTurnElement:Z=null}={})=>{let fe=f.trim();if(!fe){q("\u8ACB\u5148\u8F38\u5165\u554F\u984C\u3002","warn"),(j==="followup"?le:ne).focus();return}we();let Ce=Z instanceof HTMLElement&&O.contains(Z)?Z:null,Pe=Ce?Array.from(O.querySelectorAll(".rag-turn")).indexOf(Ce):null,je=!!Ce?.querySelector("[data-rag-answer]")&&Number.isInteger(Pe)&&Pe>=0;!je&&(x||!y)&&(b=null,p=yt(),m=[],O.innerHTML="",Mt()),p||(p=yt());let rt=++h,at=()=>a||rt!==h,Et=l;v=fe,it(!0),$e(),je||(j==="followup"?(le.value="",We()):(ne.value="",he()));let gt,ht,Ms="",Gt=null;je?(gt=Ce,ht=gt.querySelector("[data-rag-answer]"),Ms=gt.outerHTML,Gt=s.get(gt)||null,oa(gt,fe),gt.classList.remove("is-complete"),gt.classList.add("is-pending"),ht.innerHTML=Ql(fe,_),s.delete(gt)):{turnElement:gt,answerElement:ht}=Ma(fe,Ql(fe,_));let Is=_?null:gg(ht);_?(ls(null),Za()):(Ls(),ls(null)),qe(ce,!0,"\u6AA2\u7D22\u4E2D\u2026"),qe(B,!0,"\u6AA2\u7D22\u4E2D\u2026");let en=null,rs="",tn=ct=>{if(at()||!ct?.partial)return;let Ot=ht.querySelector(".answer-body");if(!Ot)return;en=ct,rs=String(ct.answer||""),Ot.innerHTML=rd(ct),Is?.collapse?.();let Qt=ht.querySelector(".answer-head-title");Qt&&(Qt.textContent=ct.streaming?"LLM \u56DE\u7B54\u751F\u6210\u4E2D":"\u6CD5\u898F\u7D50\u679C\u5DF2\u986F\u793A")},wu=ct=>{if(at()||!ct||!en?.streaming)return;rs+=ct;let Ot=ht.querySelector("[data-partial-answer]");Ot&&(Ot.textContent=rs)},_u=()=>{if(at()||!en?.streaming)return;rs="";let ct=ht.querySelector("[data-partial-answer]");ct&&(ct.textContent="\u6B63\u5728\u91CD\u65B0\u751F\u6210\u56DE\u7B54\u2026")},ku=ct=>{if(at())return;let Ot=ht.querySelector(".answer-body");if(!Ot)return;let Qt=Ot.querySelector("[data-summary-queue]");Qt||(Qt=document.createElement("div"),Qt.className="answer-notice",Qt.dataset.summaryQueue="true",Ot.appendChild(Qt));let Nn=Number(ct.position||0),Su=Number(ct.eta_s||0),xu=ct.lane==="summary"?"\u6458\u8981":"\u6AA2\u7D22";Qt.textContent=`${xu}\u6392\u968A\u4E2D\uFF1A\u524D\u9762 ${Nn} \u4F4D\uFF0C\u9810\u4F30\u7D04 ${Math.round(Su)} \u79D2\u3002`};try{let ct=_?await H.rag(fe,{testMode:_,conversationId:p}):await H.ragStream(fe,{conversationId:p,onStep:Qt=>{at()||Is?.step(Qt)},onPartial:tn,onQueued:ku,onToken:wu,onTokenReset:_u});if(at())return;Ls();let Ot=Is?.finish(!0,ct)||"";if(ht.innerHTML=Yl(fe,ct,Ot),gt&&s.set(gt,zl(ct)),gt?.classList.remove("is-pending"),gt?.classList.add("is-complete"),ct.pipeline_flow||dg(ct).then(()=>{if(at()||!ct.pipeline_flow)return;let Qt=ht.querySelector(".answer-head");if(!Qt||Qt.querySelector(".rag-wf-card"))return;let Nn=sd(ct);Nn&&Qt.insertAdjacentHTML("beforeend",Nn)}),ct.test_run?.run_id?await Ke(ct.test_run.run_id):ls(null),await Rs(fe,ct,Et,rt,{replaceIndex:Pe}),at())return;dt()}catch(ct){if(at())return;if(Ls(),je&&Ms){gt.outerHTML=Ms;let Ot=O.querySelectorAll(".rag-turn")[Pe];Ot&&Gt&&s.set(Ot,Gt)}else{let Ot=Is?.finish(!1)||"";ht.innerHTML=Tg(ct,Ot,fe),gt?.classList.remove("is-pending"),gt?.classList.add("is-complete")}dt(),q(ct.message||"\u6AA2\u7D22\u5931\u6557\u3002","danger")}finally{at()||(Ls(),qe(ce,!1),qe(B,!1))}},Qs=null,Js=({restoreFocus:f=!0}={})=>{let x=Qs;if(!x)return;Qs=null;let{bubble:j,turnElement:Z,originalQuestion:fe,width:Ce,maxWidth:Pe}=x;if(j&&(j.classList.remove("is-editing"),j.style.removeProperty("--rag-edit-width"),j.style.width=Ce,j.style.maxWidth=Pe,j.textContent=fe),f){let je=Z?.querySelector('[data-rag-question-action="edit"]');je instanceof HTMLElement&&je.focus({preventScroll:!0})}},ei=(f,x)=>{Js({restoreFocus:!1});let j=f?.querySelector(".rag-user-bubble");if(!j)return;let Z=String(x||j.textContent||"").trim();if(!Z)return;let fe=j.style.width,Ce=j.style.maxWidth,Pe=Math.max(160,j.getBoundingClientRect().width||0),je=document.createElement("textarea");je.className="rag-user-edit",je.value=Z,je.rows=1,je.setAttribute("aria-label","\u7DE8\u8F2F\u554F\u984C"),j.classList.add("is-editing"),j.style.setProperty("--rag-edit-width",`${Pe}px`),j.textContent="",j.appendChild(je),Qs={bubble:j,turnElement:f,textarea:je,originalQuestion:Z,width:fe,maxWidth:Ce};let rt=()=>{je.style.height="auto",je.style.height=`${je.scrollHeight}px`};je.addEventListener("input",rt),je.addEventListener("keydown",async at=>{if(at.isComposing)return;if(at.key==="Escape"){at.preventDefault(),Js();return}if(at.key!=="Enter"||at.shiftKey)return;at.preventDefault();let Et=je.value.trim();if(!Et){q("\u8ACB\u5148\u8F38\u5165\u554F\u984C\u3002","warn"),je.focus();return}if(ce.disabled||B.disabled){q("\u76EE\u524D\u4ECD\u5728\u6AA2\u7D22\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","warn");return}Js({restoreFocus:!1}),await $s(Et,{fresh:!1,source:"inline_edit",replaceTurnElement:f})}),je.addEventListener("blur",()=>{window.setTimeout(()=>{Qs?.textarea===je&&document.activeElement!==je&&Js({restoreFocus:!1})},0)}),requestAnimationFrame(()=>{rt(),je.focus({preventScroll:!0}),je.select(),je.setSelectionRange(0,je.value.length)})};N.addEventListener("submit",f=>{f.preventDefault(),$s(ne.value,{fresh:!0,source:"hero"})}),oe.addEventListener("submit",f=>{f.preventDefault(),$s(le.value,{fresh:!1,source:"followup"})}),ne.addEventListener("input",he),ne.addEventListener("keydown",f=>{f.key==="Enter"&&!f.shiftKey&&!f.isComposing&&(f.preventDefault(),N.requestSubmit())}),le.addEventListener("input",We),le.addEventListener("keydown",f=>{f.key==="Enter"&&!f.shiftKey&&!f.isComposing&&(f.preventDefault(),oe.requestSubmit())}),e.querySelector("#example-chips").addEventListener("click",f=>{let x=f.target.closest("[data-question]");x&&(ne.value=x.dataset.question,he(),N.requestSubmit())}),e.addEventListener("click",async f=>{let x=f.target.closest("[data-rag-question-action]"),j=f.target.closest("[data-rag-answer-action]");if(x||j){f.preventDefault(),f.stopPropagation();let Z=x?x.dataset.ragQuestionAction:j.dataset.ragAnswerAction,fe=x||j,Ce=Number(f.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches,Pe=(at=!1)=>{(at||Ce)&&document.activeElement===fe&&fe.blur()},je=String(fe?.dataset.question||"").trim(),rt=fe?.closest(".rag-turn");if(!je||!rt)return;if(Z==="feedback"){Kr(rt);return}if(Z==="copy"){try{let at=x?je:no(rt),Et=await Ws(at);q(Et?x?"\u5DF2\u8907\u88FD\u554F\u984C\u3002":"\u5DF2\u8907\u88FD\u56DE\u7B54\u3002":"\u7121\u6CD5\u8907\u88FD\u3002",Et?"ok":"danger")}finally{Pe()}return}if(Z==="share"){Pe(!0);try{await ro(Yr(rt,je),x?"Judgment RAG \u63D0\u554F":"Judgment RAG \u56DE\u7B54")}finally{Pe(!0)}return}if(Z==="edit"){ei(rt,je);return}if(Z==="reask"){if(ce.disabled){q("\u76EE\u524D\u4ECD\u5728\u6AA2\u7D22\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","warn");return}await $s(je,{fresh:!1,source:"followup"})}return}f.target.closest('[data-rag-action="refresh-models"]')&&await ua()}),Ie.addEventListener("click",async f=>{let x=f.target.closest("[data-rag-toggle]");if(x){let je=x.closest(".rag-library-section").classList.toggle("is-collapsed");x.setAttribute("aria-expanded",String(!je));return}let j=f.target.closest("[data-rag-action]"),Z=j?.dataset.ragAction||"";if(Z==="new-chat"){Wa();return}if(Z==="open-history-menu"){X(j,j.dataset.historyId);return}if(Z==="toggle-pin"){await Ea(j.dataset.historyId);return}if(Z==="select-project"){Ja(j.dataset.projectId||"");return}if(Z==="show-project-form"){Va();return}if(Z==="cancel-project"){Tn();return}if(Z==="more-recent"){u+=12,Mt();return}if(Z==="clear-project"){Ja("");return}let fe=f.target.closest("[data-history-open]");if(!fe)return;let Ce=n.find(Pe=>String(Pe.id)===String(fe.dataset.historyId));Ce&&(l=String(Ce.project_id||""),Mt(),!Xr(Ce)&&(b=null,m=[],$s(Ce.title,{fresh:!0,source:"history"})))}),Ie.addEventListener("submit",async f=>{let x=f.target.closest('[data-rag-form="project"]');x&&(f.preventDefault(),await En(x))}),G.addEventListener("click",f=>{let x=f.target.closest(".rag-mode-head");!x||f.target.closest("button, a")||(Q=!Q,x.closest(".rag-mode-card")?.classList.toggle("is-expanded",Q),x.setAttribute("aria-expanded",String(Q)))}),G.addEventListener("keydown",f=>{if(f.key!=="Enter"&&f.key!==" ")return;let x=f.target.closest(".rag-mode-head");x&&(f.preventDefault(),x.click())}),P.addEventListener("click",async f=>{let x=f.target.closest("[data-workspace-action]");if(!x)return;let j=x.dataset.workspaceAction;if(j==="friend-share"){f.preventDefault();let Z=Number(f.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches;try{if(typeof navigator.share=="function")try{await navigator.share({title:"Judgment RAG Console",url:Bl});return}catch(Ce){if(Ce?.name==="AbortError")return}let fe=await Ws(Bl);q(fe?"\u5DF2\u8907\u88FD\u7DB2\u7AD9\u9023\u7D50\u3002":"\u7121\u6CD5\u5206\u4EAB\u7DB2\u7AD9\u9023\u7D50\u3002",fe?"ok":"danger")}finally{Z&&x.blur()}return}if(j==="menu"){C.hidden?Je():we();return}if(j==="share"){let Z=Number(f.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches;Z&&x.blur();try{await bt()}finally{Z&&x.blur()}}}),C.addEventListener("click",async f=>{let x=f.target.closest("[data-workspace-menu-action]");if(!x)return;let j=x.dataset.workspaceMenuAction;if(j==="back"){Re();return}let Z=me();if(!Z){we(),q("\u76EE\u524D\u6C92\u6709\u53EF\u7BA1\u7406\u7684\u5C0D\u8A71\u3002","warn");return}j==="rename"?(we(),await Se(Z)):j==="pin"?(we(),await Ea(Z.id)):j==="delete"?(we(),await de(Z)):j==="move"?Qe(Z):j==="assign-project"&&(we(),await xe(Z,x.dataset.projectId||""))}),re.addEventListener("click",As),document.addEventListener("click",qs),document.addEventListener("keydown",vt),window.addEventListener("scroll",It,{capture:!0,passive:!0}),window.addEventListener("resize",Ye),Ee.addEventListener("click",async()=>{if(!n.length){q("\u76EE\u524D\u6C92\u6709\u53EF\u6E05\u9664\u7684\u63D0\u554F\u7D00\u9304\u3002","info");return}window.confirm("\u78BA\u5B9A\u6E05\u9664\u9019\u500B\u700F\u89BD\u5668\u7684\u6240\u6709\u63D0\u554F\u7D00\u9304\uFF1F")&&(await Qc(),await ss(),q("\u5DF2\u6E05\u9664\u672C\u6A5F\u63D0\u554F\u7D00\u9304\u3002","ok"))}),he(),await Promise.allSettled([da(),ss(),Zr(),jn()]),await Tt();let sc=!1;if(t?.token&&(sc=await ts(t.token)),!sc){let f="",x="home";try{f=window.sessionStorage.getItem("judgment.pending_question")||"",window.sessionStorage.removeItem("judgment.pending_question")}catch{f=""}!f&&typeof window.__judgmentPendingQuestion=="string"&&(f=window.__judgmentPendingQuestion),delete window.__judgmentPendingQuestion,!f&&t?.question&&(f=t.question,x="share"),f=String(f||"").trim().slice(0,500),f&&ne&&(ne.value=f,he(),window.setTimeout(()=>{a||$s(f,{fresh:!0,source:x})},40))}return()=>{a=!0,Ls(),Ye(),ca(),Y&&se.contains(Ie)&&(se.replaceChildren(),document.body.classList.remove("rag-sidebar-active")),St(),window.removeEventListener("scroll",ut,{capture:!0}),window.removeEventListener("resize",ut),Te&&(Te.remove(),Te=null),document.removeEventListener("click",qs),document.removeEventListener("keydown",vt),window.removeEventListener("scroll",It,{capture:!0}),window.removeEventListener("resize",Ye),document.documentElement.classList.remove("dialog-open"),window.removeEventListener("judgment:test-mode",Ya),v&&O.setAttribute("data-last-question",v)}}var xo={};ys(xo,{clearUpdateConsumed:()=>ho,isUpdateConsumed:()=>jr,markUpdateConsumed:()=>vd,newRunVisible:()=>Tr,render:()=>Df,workflowPanelMarkup:()=>jd});var id=["overview","law_download","order_download","legal_index_versions","judgment_download","judgment_import","judgment_parquet","index_versions","normalize_courts","backfill_law_articles"],go=new Set(["legal_index_versions","judgment_import","index_versions"]),od=new Map,fo=new Set,bo=new Set;function yn(e){let t=Number(e);if(!Number.isFinite(t)||t<0)return"\u2014";if(t<60)return`${Math.round(t)} \u79D2`;let s=Math.floor(t/60),a=Math.round(t%60);if(s<60)return`${s} \u5206 ${a} \u79D2`;let n=Math.floor(s/60),i=s%60;if(n<24)return`${n} \u5C0F\u6642 ${i} \u5206`;let o=Math.floor(n/24),c=n%24;return`${o} \u5929 ${c} \u5C0F\u6642`}function Tr(e,t=""){let s=e?.active_run?.id||e?.last_run?.id||"";return!!e?.active_run||!!(s&&s!==t)}function mo(e){return String(e||"").trim().replace(/:latest$/,"")}var Cg={running:{label:"\u57F7\u884C\u4E2D",tone:"info"},success:{label:"\u5B8C\u6210",tone:"ok"},partial:{label:"\u90E8\u5206\u5B8C\u6210",tone:"warn"},update:{label:"\u66F4\u65B0",tone:"warn"},failed:{label:"\u5931\u6557",tone:"danger"},interrupted:{label:"\u5DF2\u4E2D\u6B62",tone:"warn"},stale:{label:"\u72C0\u614B\u5931\u6548",tone:"warn"},skipped:{label:"\u7565\u904E",tone:"idle"},pending:{label:"\u7B49\u5F85",tone:"idle"},idle:{label:"\u5F85\u547D",tone:"idle"},no_change:{label:"\u5B8C\u6210",tone:"ok"},operational:{label:"\u6B63\u5E38",tone:"ok"},degraded:{label:"\u964D\u7D1A",tone:"warn"},unavailable:{label:"\u7121\u6CD5\u53D6\u5F97",tone:"danger"},missing:{label:"\u5C1A\u7121\u7D00\u9304",tone:"idle"},error:{label:"\u8B80\u53D6\u5931\u6557",tone:"danger"},ok:{label:"\u6B63\u5E38",tone:"ok"},provided:{label:"\u5916\u90E8\u63D0\u4F9B",tone:"info"}},vo=["download","parquet","postgres","qdrant"],Rg={download:"\u4E0B\u8F09",parquet:"Parquet",postgres:"PostgreSQL",qdrant:"Qdrant"},Ig={judgment:{download:["download"],parquet:["raw_parquet","extract"],postgres:["postgres"],qdrant:["qdrant"]},law:{download:["download"],parquet:["raw_parquet","parse"],postgres:["postgres"],qdrant:["qdrant"]},order:{download:["download"],parquet:["raw_parquet","parse"],postgres:["postgres"],qdrant:["qdrant"]}},cd={complete:"\u5B8C\u6210",incomplete:"\u672A\u5B8C\u6210",pending:"\u5F85\u66F4\u65B0",processing:"\u8655\u7406\u4E2D",empty:"\u7121\u8CC7\u6599",not_applicable:"\u5DF2\u53D6\u4EE3"},ld={complete:"is-green",incomplete:"is-red",pending:"is-pending",processing:"is-gray",empty:"is-empty",not_applicable:"is-empty"};var gs=new Map,fs="",na="",$o=new Set;function vd(e){e&&$o.add(String(e))}function ho(e){e&&$o.delete(String(e))}function jr(e){return $o.has(String(e))}var dd={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"},ud={ok:"is-ok",warn:"is-warn",danger:"is-danger",info:"is-idle",idle:"is-idle"},Pg={judgment:"\u5224\u6C7A",law:"\u6CD5\u898F",order:"\u547D\u4EE4",system:"\u7CFB\u7D71"};var Er={law_download:"law",order_download:"order",judgment_download:"judgment"},Og={law:"law_download",order:"order_download",judgment:"judgment_download"},pd={law_download:"\u6CD5\u898F\u4E0B\u8F09",order_download:"\u547D\u4EE4\u4E0B\u8F09",judgment_download:"\u5224\u6C7A\u4E0B\u8F09"},Dg={law_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u4E26\u6BD4\u5C0D\u55CE\uFF1F\u4E0B\u8F09\u5F8C\u6703\u5BEB\u5165\u539F\u59CB Parquet\uFF1B\u82E5\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u66F4\u65B0 PostgreSQL\u3002",order_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u4E26\u6BD4\u5C0D\u55CE\uFF1F\u4E0B\u8F09\u5F8C\u6703\u5BEB\u5165\u539F\u59CB Parquet\uFF1B\u82E5\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u66F4\u65B0 PostgreSQL\u3002",judgment_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u5224\u6C7A RAR \u55CE\uFF1F\uFF08\u4E0D\u6703\u81EA\u52D5\u532F\u5165 PostgreSQL \u6216\u5EFA\u7ACB Qdrant \u7D22\u5F15\uFF09"},Bg=new Set(["law_download","order_download","judgment_download","legal_index_versions","index_versions"]),Fg={law_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u4E0B\u8F09 ZIP \u2192 \u539F\u59CB Parquet\uFF1B\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u89E3\u6790\u689D\u6587\u4E26\u66F4\u65B0 PostgreSQL\u3002\u6CD5\u898F RAG \u76F4\u63A5\u67E5\u8A62 PostgreSQL\uFF0C\u4E0D\u5BEB\u5165 Qdrant\uFF1BIndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u63D0\u554F\u7D00\u9304\u3002",order_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u4E0B\u8F09 ZIP \u2192 \u539F\u59CB Parquet\uFF1B\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u89E3\u6790\u689D\u6587\u4E26\u66F4\u65B0 PostgreSQL\u3002\u547D\u4EE4 RAG \u76F4\u63A5\u67E5\u8A62 PostgreSQL\uFF0C\u4E0D\u5BEB\u5165 Qdrant\uFF1BIndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u63D0\u554F\u7D00\u9304\u3002",judgment_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u53EA\u4E0B\u8F09\u5224\u6C7A RAR\u3002PostgreSQL\uFF0FParquet \u532F\u5165\u8207 Qdrant \u7D22\u5F15\u9700\u53E6\u57F7\u884C\u300C\u5224\u6C7A\u532F\u5165\u300D\u6216\u5B8C\u6574\u8CC7\u6599\u66F4\u65B0\uFF1BIndexedDB \u4E0D\u53C3\u8207\u8CC7\u6599\u7BA1\u7DDA\u3002",judgment_import:"\u6D41\u7A0B\u7BC4\u570D\uFF1ARAR \u2192 \u539F\u59CB\u8CC7\u6599\u6AA2\u67E5\uFF0FParquet \u5099\u4EFD \u2192 \u91D1\u878D\u6CD5\u898F\u7BE9\u9078 \u2192 PostgreSQL\u3002Qdrant \u7D22\u5F15\u9700\u53E6\u57F7\u884C\uFF1BIndexedDB \u4E0D\u53C3\u8207\u8CC7\u6599\u7BA1\u7DDA\u3002",judgment_parquet:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u5F9E PostgreSQL \u532F\u51FA\u67E5\u8A62\u7528 Parquet \u5FEB\u7167\uFF1B\u4E0D\u5BEB\u5165 Qdrant\uFF0FIndexedDB\u3002",index_versions:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u5EFA\u7ACB\u4E26\u9A57\u8B49\u65B0\u7684 Qdrant collection\uFF0C\u5B8C\u6210\u5F8C\u539F\u5B50\u5207\u63DB alias\uFF1BIndexedDB \u4E0D\u53C3\u8207\u3002"};function ra(e){return Cg[e]||{label:e?String(e):"\u672A\u77E5",tone:"idle"}}function cs(e,t){let s=ra(e);return`<span class="badge ${dd[s.tone]||dd.idle}"><span class="status-dot ${ud[s.tone]||ud.idle}"></span>${r(t||s.label)}</span>`}function Ct(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";let s=Math.max(0,Math.min(100,t));return`${Number.isInteger(s)?s:s.toFixed(1)}%`}function md(e){return e==null?"\u7121\u6CD5\u53D6\u5F97":d(e)}function hd(e){return e&&e.color?String(e.color):"var(--accent)"}function yo(e){let t=e.unit==="bytes"?"":e.unit||"\u7B46",s=e.current,a=e.total;return["skipped","pending","idle"].includes(e.status)?"\u2014":s==null?e.status==="running"?"\u9032\u884C\u4E2D":"\u2014":e.unit==="bytes"?a?`${Oe(s)} / ${Oe(a)}`:Oe(s):a?`${d(s)} / ${d(a)} ${t}`:`${d(s)} ${t}`}function ya(e,t,s="",a=""){return`<div class="processing-summary-card">
    <span class="processing-summary-label">${r(e)}</span>
    <span class="processing-summary-value">${t}</span>
    ${s?`<span class="processing-summary-hint">${s}</span>`:""}
    ${a}
  </div>`}function Hg(e){let t=e.database||{},s=e.index||{},a=e.local_archives||{},n=e.raw_backups||{},i=n.totals||{},o=e.state||{},c=e.capabilities||{},l=e.mode==="running"?"\u57F7\u884C\u4E2D":"\u5F85\u547D",u=t.status==="operational",v=s.status==="operational",h=a.available!==!1,b=n.available!==!1,p=v?`${d(s.indexed)} / ${d(s.total)}`:cs(s.status||"unavailable"),m=v?`${Ct(s.percent)} \xB7 \u5C1A\u9918 ${d(s.remaining)} \u7B46`:r(s.error||"\u7121\u6CD5\u67E5\u8A62 Qdrant \u7D22\u5F15\u8986\u84CB\u7387\u3002"),y=h?`${d(a.unprocessed)} / ${d(a.total)}`:cs("unavailable"),_=h?`\u672A\u8655\u7406 / \u5168\u90E8 \xB7 ${Oe(a.unprocessed_bytes)} \u5F85\u8655\u7406`:r(a.error||"\u627E\u4E0D\u5230\u5224\u6C7A\u8CC7\u6599\u76EE\u9304\u3002");return`<div class="processing-summary">
    ${Cs(sf(e))}
    ${ya("\u8655\u7406\u72C0\u614B",cs(e.status||"unknown"),`${r(l)} \xB7 \u66F4\u65B0\u65BC <span data-processing-updated-at>\u2014</span>`)}
    ${ya("\u672A\u8655\u7406\u58D3\u7E2E\u6A94",r(y),_)}
    ${ya("\u539F\u59CB\u8CC7\u6599\u5099\u4EFD",b?`${d(n.count)} \u6A94`:cs("unavailable"),b?`\u5171 ${d(i.row_count)} \u7B46 \xB7 ${Oe(i.compressed_bytes)}`:r(n.error||"\u7121\u6CD5\u6383\u63CF\u539F\u59CB\u8CC7\u6599\u5099\u4EFD\u3002"))}
    ${ya("PostgreSQL \u5224\u6C7A",u?d(t.judgment_count):cs("unavailable"),u?`\u6CD5\u898F ${md(t.law_count)} \xB7 \u547D\u4EE4 ${md(t.order_count)}`:r(t.error||"\u7121\u6CD5\u67E5\u8A62 PostgreSQL\u3002"))}
    ${ya("Qdrant \u7D22\u5F15",p,m)}
    ${ya("\u72C0\u614B\u6A94",cs(o.status||"missing"),o.updated_at?`\u66F4\u65B0\u65BC ${r(_e(o.updated_at))}`:r(o.detail||"\u5C1A\u7121\u8655\u7406\u72C0\u614B\u7D00\u9304\u3002"))}
    ${ya("\u5F85\u8655\u7406\u5DE5\u4F5C",c.can_start_update===!1?"\u66AB\u505C\u555F\u52D5":"\u53EF\u958B\u59CB\u66F4\u65B0",c.start_blocked_reason?r(c.start_blocked_reason):`\u672A\u8655\u7406 ${d(c.unprocessed_archives)} \u500B \xB7 \u7D22\u5F15\u5F85\u88DC ${d(c.index_backlog)} \u7B46${c.external_processes?` \xB7 \u5916\u90E8\u7A0B\u5E8F ${d(c.external_processes)} \u500B`:""}`)}
  </div>`}function zg(e){let t=e.timeline||{},s=Array.isArray(t.stages)?t.stages:[],a=`<div class="report-section-head">
    <div>
      <div class="report-kicker">ELAPSED COMPOSITION</div>
      <h2 class="report-section-title">\u6574\u9AD4\u8655\u7406\u6642\u9593</h2>
      <p class="processing-section-sub">\u9577\u5EA6\u4F9D\u5F8C\u7AEF\u8A18\u9304\u7684\u5BE6\u969B\u968E\u6BB5\u8017\u6642\u6BD4\u4F8B\u6392\u5217\uFF1B\u672A\u57F7\u884C\u6216\u7121\u6CD5\u53D6\u5F97\u7684\u968E\u6BB5\u4E0D\u6703\u88AB\u8A08\u5165\u3002</p>
    </div>
  </div>`;if(!t.available||!s.length)return`<section class="report-card processing-card">
      <div class="report-head">${a}</div>
      <div class="report-section">
        <div class="processing-empty">${r(t.label||"\u5C1A\u7121\u53EF\u8A08\u7B97\u7684\u968E\u6BB5\u8017\u6642\uFF1B\u57F7\u884C\u8CC7\u6599\u66F4\u65B0\u6216\u7D22\u5F15\u5F8C\u6703\u986F\u793A\u3002")}</div>
      </div>
    </section>`;let n=s.map(o=>`<span class="processing-stack-segment" style="width:${Math.max(0,Number(o.percent)||0)}%;background:${r(o.color||"var(--accent)")}" title="${r(`${o.label} ${Me(o.duration_ms)} (${Ct(o.percent)})`)}"></span>`).join(""),i=s.map(o=>`<div class="processing-legend-item">
        <span class="processing-legend-swatch" style="background:${r(o.color||"var(--accent)")}"></span>
        <span class="processing-legend-label">${r(o.label)}</span>
        <span class="mono">${Me(o.duration_ms)}</span>
        <span class="processing-legend-percent mono">${Ct(o.percent)}</span>
        ${cs(o.status)}
      </div>`).join("");return`<section class="report-card processing-card">
    <div class="report-head">${a}</div>
    <div class="report-section">
      <div class="processing-timeline-label">
        <span>${r(t.label||"\u968E\u6BB5\u8017\u6642")}</span>
        <span class="mono">\u7E3D\u8A08 ${Me(t.total_ms)}</span>
      </div>
      <div class="processing-stack" role="img" aria-label="\u968E\u6BB5\u8017\u6642\u6BD4\u4F8B">${n}</div>
      <div class="processing-legend">${i}</div>
    </div>
  </section>`}function Ug(e){let t=Array.isArray(e.recent_runs)?e.recent_runs:[],s=new Map((e.branches||[]).map(i=>[i.key,i.label])),a=`<div class="report-section-head">
    <div>
      <div class="report-kicker">RECENT RUNS</div>
      <h2 class="report-section-title">\u6700\u8FD1\u8655\u7406\u7D00\u9304</h2>
      <p class="processing-section-sub">\u5305\u542B\u8CC7\u6599\u66F4\u65B0\u3001\u5224\u6C7A\u4E0B\u8F09\u3001\u5224\u6C7A\u532F\u5165\u3001Parquet\u3001Qdrant \u8207\u6CD5\u898F\uFF0F\u547D\u4EE4\u4E0B\u8F09\u3002</p>
    </div>
  </div>`;if(!t.length)return`<section class="report-card processing-card">
      <div class="report-head">${a}</div>
      <div class="report-section"><div class="processing-empty">\u5C1A\u7121\u8655\u7406\u7D00\u9304\u3002</div></div>
    </section>`;let n=t.map(i=>{let o=s.get(i.branch)||Pg[i.branch]||i.branch||"\u2014";return`<div class="processing-run">
        <div class="processing-run-head">
          <span class="badge badge-neutral">${r(o)}</span>
          <strong>${r(i.title||"\u8655\u7406")}</strong>
          ${cs(i.status)}
          <span class="grow"></span>
          <span class="mono faint">${r(_e(i.finished_at||i.started_at))}</span>
          <span class="mono">${i.duration_ms?Me(i.duration_ms):"\u2014"}</span>
        </div>
        ${i.message?`<div class="processing-run-message">${r(i.message)}</div>`:""}
      </div>`}).join("");return`<section class="report-card processing-card">
    <div class="report-head">${a}</div>
    <div class="report-section"><div class="processing-run-list">${n}</div></div>
  </section>`}function Gg(e){let t=Array.isArray(e.notices)?e.notices:[];return t.length?`<div class="processing-notices">${t.map(s=>Fe({tone:s.tone||"info",title:s.title,text:r(s.message||"")})).join("")}</div>`:""}function $d(e,t){if(e==="law"||e==="order")return t==="qdrant"?"legal_index_versions":`${e}_download`;if(e==="judgment"){if(t==="download")return"judgment_download";if(t==="parquet"||t==="postgres")return"judgment_import";if(t==="qdrant")return"index_versions"}return""}function wo({month:e,year:t,monthNo:s,stageOrder:a,stageLabels:n,stageStatuses:i,overall:o,active:c,processing:l=!1,workflowForStage:u,stageProgress:v=null,variant:h="legacy"}){let b=i||{},p=h==="index"||h==="import",m=String(e?.month||`${t}${String(s).padStart(2,"0")}`),y=e?.month_label||`${t}-${String(s).padStart(2,"0")}`,_=P=>p&&P==="processing"?"\u57F7\u884C\u4E2D":cd[P]||cd.empty,L=P=>{let S=b[P]||"empty";if(!(S==="processing"||P==="qdrant"&&S==="incomplete"))return null;let J;if(typeof v=="function")J=v(P,m,S);else if(h==="import"&&v&&typeof v=="object")J=v[P];else return null;let O=Number(J);return Number.isFinite(O)?Math.max(0,Math.min(100,O)):null},M=a.map(P=>{let S=b[P]||"empty",C=L(P),J=P==="qdrant"&&S==="incomplete"&&C!==null&&C>0,O=J?"\u5DF2\u8655\u7406":_(S),z=!J&&C!==null&&C>0?` ${C.toFixed(1)}%`:"";return`${n[P]||P}\uFF1A${O}${z}`}).join(" \xB7 "),w=(e?.versions||[]).map(P=>P.version_code).filter(Boolean),D=[...new Set([...e?.files||[],...e?.local_files||[],...e?.imported_files||[]])].filter(Boolean),Q=w.length?` \xB7 \u7248\u672C ${w.join("\u3001")}`:D.length?` \xB7 ${D.join("\u3001")}`:"",N=e?.detail?` \xB7 ${e.detail}`:"",ne=e?`${y} \xB7 ${M}${Q}${N}`:`${y} \xB7 \u7121\u8CC7\u6599`,ce=p?o==="empty"?"is-empty":"is-neutral":ld[o]||"is-empty",ee=a.map(P=>{let S=b[P]||"empty",C=S==="incomplete"||S==="pending"?u(P):"",J=C?"button":"span",O=C?` type="button" data-timeline-workflow="${r(C)}"`:"",z=L(P),oe=P==="qdrant"&&S==="incomplete"&&z!==null&&z>0,le=S==="processing"&&z!==null?` ${z.toFixed(1)}%`:"",B=oe?"\u5DF2\u8655\u7406":_(S),be=S==="complete"?"is-complete":S==="processing"?"is-running":oe?"is-partial":S==="incomplete"?"is-incomplete":S==="pending"?"is-pending":"is-empty",ue=p?["index-month-block","processing-month-stage",`is-${P}`,be,C?"is-actionable":""]:["processing-month-stage",`is-${P}`,ld[S]||"is-empty",be,C?"is-actionable":""],Ie=(S==="processing"||oe)&&z!==null?` style="--stage-progress:${z.toFixed(1)}%"`:"";return`<${J} class="${ue.filter(Boolean).join(" ")}"${O}${Ie} title="${r(`${n[P]||P}\uFF1A${B}${le}${C?"\uFF08\u9EDE\u9078\u524D\u5F80\u8655\u7406\uFF09":""}`)}" aria-label="${r(`${y} ${n[P]||P} ${B}${le}${C?"\uFF0C\u9EDE\u9078\u524D\u5F80\u8655\u7406":""}`)}"></${J}>`}).join("");return p?`<td class="judgment-month index-month index-month-are processing-month ${ce}${c?" is-current":""}${l&&!c?" is-processing-current":""}" data-month="${r(m)}" title="${r(ne)}" aria-label="${r(ne)}"${c?' aria-current="true"':""}>
    <span class="index-month-number">${s}</span>
    <span class="index-month-blocks">${ee}</span>
  </td>`:`<td class="judgment-month import-month processing-month${c?" is-current":""} is-${r(o)}" data-month="${r(m)}" title="${r(ne)}" aria-label="${r(ne)}"${c?' aria-current="true"':""}>
    <span class="processing-month-number">${s}</span>
    <span class="processing-month-stages">${ee}</span>
  </td>`}function Qg(e,t,s,a,n){return wo({month:t,year:s,monthNo:a,stageOrder:vo,stageLabels:Rg,stageStatuses:t?.stages||{},overall:t?.overall||"empty",active:!!(t?.active||t?.overall==="processing"),workflowForStage:i=>$d(e.key,i),stageProgress:n,variant:"index"})}function Jg(e,t,s){let a=Number(e?.total_months)||t.length||0,n=Number(s?.complete)||0,i=Number(s?.incomplete)||0,o=Number(s?.superseded)||0,c=a>0?(n+o)/a*100:null,l=["download","prepared","indexed"],u=0,v=0;for(let b of t){let p=b?.stages||{};for(let m of l){let y=p[m];!y||y==="empty"||y==="not_applicable"||(u+=1,y==="complete"&&(v+=1))}}return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",d(n),"\u5DF2\u5B8C\u6210 D\uFF0FP\uFF0FI \u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",d(i+(Number(s?.processing)||0)),"\u4ECD\u6709\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\u3002"],["\u5DF2\u53D6\u4EE3\u6708\u4EFD",d(o),"\u820A\u7248\u672C\u5DF2\u88AB\u76EE\u524D\u7248\u672C\u53D6\u4EE3\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",d(a),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Ct(c),"\u5B8C\u6210\u6216\u5DF2\u53D6\u4EE3\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${d(v)} / ${d(u)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([b,p,m])=>`<span class="index-runtime-metric" title="${r(m)}"><span>${r(b)}</span><strong>${r(p)}</strong></span>`).join("")}</div>`}function Vg(e,t,s,a){let n=Number(e?.total_months)||t.length||0,i=Number(s?.complete)||0,o=Number(s?.incomplete)||0,c=Number(s?.processing)||0,l=Number(a?.gray)||0,u=n>0?i/n*100:null,v=0,h=0;for(let p of t){let m=p?.import_stages||{};for(let y of["extract","raw_parquet","filter","postgres"]){let _=m[y];!_||_==="empty"||(v+=1,_==="complete"&&(h+=1))}}return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",d(i),"\u56DB\u500B\u532F\u5165\u968E\u6BB5\u90FD\u5B8C\u6210\u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",d(o+c),"\u4ECD\u6709\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\uFF08\u542B\u8655\u7406\u4E2D\uFF09\u3002"],["\u6709\u66F4\u65B0\u6708\u4EFD",d(l),"\u5075\u6E2C\u5230\u6709\u65B0\u8CC7\u6599\u53EF\u66F4\u65B0\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",d(n),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Ct(u),"\u5B8C\u6210\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${d(h)} / ${d(v)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([p,m,y])=>`<span class="index-runtime-metric" title="${r(y)}"><span>${r(p)}</span><strong>${r(m)}</strong></span>`).join("")}</div>`}function Wg(e,{titleSuffix:t="\u7D22\u5F15\u7248\u672C\u6642\u9593\u8868"}={}){let s=`${r(e?.label||"\u6CD5\u898F\uFF0F\u547D\u4EE4")} ${r(t)}`,a=Array.isArray(e?.months)?e.months:[];if(!a.length)return`<section class="report-card processing-card import-files-card law-index-timeline-card">
      <div class="side-card-head">
        <span class="side-card-title">${g(e?.key==="order"?"file":"layers",14)}${s}</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u5C1A\u7121\u4E0B\u8F09\u7248\u672C\u6216\u7D22\u5F15\u7D00\u9304\u3002</div>
    </section>`;let n=new Map(a.map(b=>[String(b.month),b])),i=[...new Set(a.map(b=>b.year))].sort((b,p)=>String(p).localeCompare(String(b))),o=["download","prepared","indexed"],c=e.stage_labels||{download:"D \u4E0B\u8F09\u7248\u672C",prepared:"P \u8CC7\u6599\u5C31\u7DD2",indexed:"I \u7D22\u5F15\u8986\u84CB"},l=e.summary||{},u=e.current||{},v=i.map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,L=`${b}${String(_).padStart(2,"0")}`,M=n.get(L);return wo({month:M,year:b,monthNo:_,stageOrder:o,stageLabels:c,stageStatuses:M?.stages||{},overall:M?.overall||"empty",active:!!M?.active,workflowForStage:w=>w==="indexed"?"legal_index_versions":`${e.key}_download`,variant:"index"})}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join(""),h=u.month?`<div class="index-current-row">
        <span class="badge badge-info">${g("activity",11)}${r(u.label||"\u76EE\u524D\u7248\u672C")}</span>
        <strong class="mono">${r(u.month_label||Nr(u.month))}</strong>
        <span class="mono">${r(u.file||"\u2014")}</span>
        <span class="index-current-copy">${r(u.detail||"")}</span>
      </div>`:"";return`<section class="report-card processing-card import-files-card law-index-timeline-card" data-law-index-timeline="${r(e.key||"")}">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${g(e.key==="order"?"file":"layers",14)}${s}</span>
      ${Jg(e,a,l)}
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
  </section>`}function Kg(e,t={}){let s=Array.isArray(e)?e:[];return s.length?`<div class="law-index-timelines">${s.map(a=>Wg(a,t)).join("")}</div>`:""}function yd({activeMonth:e,activeArchive:t,activePhase:s="",processingMonth:a="",processingArchive:n="",stageLabels:i={}}){if(!e||!t)return"";let o=`${String(e).slice(0,4)}-${String(e).slice(4,6)}`,c=i[s]||(s?"\u6E96\u5099\u4E2D":""),l=`${String(a||"").slice(0,4)}-${String(a||"").slice(4,6)}`,u=!!a&&(a!==e||n!==t);return`<span class="badge badge-info">${g("activity",11)}\u76EE\u524D\u532F\u5165</span>
    <strong class="mono">${r(o)}</strong>
    <span class="mono">${r(t)}</span>
    ${c?`<span class="badge badge-neutral">${r(c)}</span>`:""}
    ${u?`<span class="processing-current-processing">
            <span class="faint">\u8655\u7406\u4E2D</span>
            <strong class="mono">${r(l)}</strong>
            <span class="mono">${r(n||"\u2014")}</span>
          </span>`:""}`}function Yg(e,t,s,a){let n=[];for(let i=1;i<=12;i+=1){let o=`${t}${String(i).padStart(2,"0")}`;n.push(Qg(e,s.get(o),t,i,a))}return`<tr><th scope="row">${t}</th>${n.join("")}</tr>`}function Xg(e){let t=e?.models||{};return[["Embedding",t.embedding],["Rerank",t.rerank]].filter(([,s])=>s&&(s.label||s.model)).map(([s,a])=>{let n=a.label||[a.host,a.model].filter(Boolean).join(" ")||"\u2014",i=[`${s} \u4E3B\u6A5F\u8207\u6A21\u578B\uFF1A${n}`,a.url?`\u7AEF\u9EDE\uFF1A${a.url}`:"",s==="Rerank"&&a.enabled===!1?"RAG_RERANK_ENABLED=false":""].filter(Boolean).join(" \xB7 ");return`<span class="processing-timeline-model" title="${r(i)}">${s} <strong class="mono">${r(n)}</strong>${s==="Rerank"&&a.enabled===!1?' <span class="faint">\u672A\u555F\u7528</span>':""}</span>`}).join("")}function Zg(e,t,s){let a=Number(e?.total_months)||t.length||0,n=Number(s?.complete)||0,i=a>0?n/a*100:null,o=t.reduce((v,h)=>{let b=h?.stages||{};return v+vo.filter(p=>!!b[p]&&b[p]!=="empty"&&b[p]!=="not_applicable").length},0),c=t.reduce((v,h)=>{let b=h?.stages||{};return v+vo.filter(p=>b[p]==="complete").length},0),l=(Number(s?.incomplete)||0)+(Number(s?.processing)||0);return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",d(n),"\u5DF2\u5B8C\u6210\u5168\u90E8\u56DB\u500B\u968E\u6BB5\u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",d(l),"\u4ECD\u6709\u81F3\u5C11\u4E00\u500B\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\u3002"],["\u6709\u66F4\u65B0\u6708\u4EFD",d(s?.update||0),"\u5075\u6E2C\u5230\u6709\u65B0\u8CC7\u6599\u53EF\u66F4\u65B0\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",d(a),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Ct(i),"\u5B8C\u6210\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${d(c)} / ${d(o)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([v,h,b])=>`<span class="index-runtime-metric" title="${r(b)}"><span>${r(v)}</span><strong>${r(h)}</strong></span>`).join("")}</div>`}function ef(e,t){let s=new Map((Array.isArray(e?.workflows)?e.workflows:[]).map(v=>[String(v.id||""),v])),a=t.key==="judgment"?"index_versions":"legal_index_versions",i=s.get(a)?.index_runtime||{},o=v=>{if(v==null||v==="")return null;let h=Number(v);return Number.isFinite(h)?Math.max(0,Math.min(100,h)):null},c=new Map((Array.isArray(i.months)?i.months:[]).map(v=>[String(v?.month||""),o(v?.percent)])),l=new Map(Object.entries(i.active_coverage||{}).map(([v,h])=>[String(v),o(h?.percent)])),u=(v,h)=>{let b=s.get(String(v||""));if(!b)return null;let p=b.progress||{},m=Array.isArray(p.stages)?p.stages:[];for(let y of h){let _=m.find(M=>String(M.key)===y),L=o(_?.percent);if(L!==null)return L}return o(p.percent)};return(v,h,b)=>{let p=String(h||"");if(v==="qdrant"){let _=c.get(p),L=l.get(p);if(b==="processing"){if(_!==null&&_>0)return _;if(L!==null&&L>0)return L}else return b==="incomplete"?_!==null&&_>0?_:L!==null&&L>0?L:0:null}let m=$d(t.key,v);if(!m)return null;let y=(Ig[t.key]||{})[v]||[v];return u(m,y)}}function tf(e){let t=Array.isArray(e.file_timelines)?e.file_timelines:[];return t.length?`<div class="processing-timeline-overview">${t.map(s=>{let a=Array.isArray(s.months)?s.months:[],n=new Map(a.map(v=>[String(v.month||""),v])),i=[...new Set(a.map(v=>Number(v.year)))].filter(v=>Number.isFinite(v)).sort((v,h)=>h-v),o=s.summary||{},c=s.current||null,l=Xg(s),u=ef(e,s);return`<section class="report-card processing-card import-files-card processing-timeline-card" data-processing-timeline="${r(s.key||"")}">
        <div class="side-card-head index-runtime-head">
          <span class="side-card-title">${g(s.icon||"activity",14)}${r(s.title||`${s.label||""}\u8655\u7406\u6642\u9593\u8868`)}</span>
          ${Zg(s,a,o)}
        </div>
        ${l?`<div class="index-runtime-summary">${l}</div>`:""}
        ${c?`<div class="index-current-row">
                <span class="badge badge-info">${g("activity",11)}${r(c.label||"\u76EE\u524D")}</span>
                <strong class="mono">${r(c.month_label||"\u2014")}</strong>
                <span class="mono">${r(c.file||"\u2014")}</span>
                ${c.detail?`<span class="index-current-copy">${r(c.detail)}</span>`:""}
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
          ${a.length?`<div class="judgment-months-scroll">
                  <table class="judgment-months-table index-months-table processing-months-table">
                    <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(v,h)=>`<th scope="col">${h+1}</th>`).join("")}</tr></thead>
                    <tbody>${i.map(v=>Yg(s,v,n,u)).join("")}</tbody>
                  </table>
                </div>`:'<div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u8CC7\u6599\u3002</div>'}
          <p class="judgment-months-hint">${s.key==="judgment"?"\u5224\u6C7A\u4EE5\u88C1\u5224\u66F8\u6708\u4EFD\u986F\u793A\u3002":"\u6CD5\u898F\uFF0F\u547D\u4EE4\u4EE5\u4F86\u6E90\u7248\u672C\u6708\u4EFD\u986F\u793A\u3002"}\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\u70BA\u4E0B\u8F09\u3001Parquet\u3001PostgreSQL\u3001Qdrant \u56DB\u500B\u968E\u6BB5\uFF1B\u5BE6\u5FC3\u65B9\u584A\u8868\u793A\u5B8C\u6210\uFF0C\u672A\u5B8C\u6210\u968E\u6BB5\u4EE5 25% \u6DFA\u8272\u8868\u793A\uFF0CQdrant \u4E4B\u524D\u5DF2\u8655\u7406\u4F46\u5C1A\u672A\u5B8C\u6210\u6642\u4EE5\u5B8C\u6210\u8272\u9032\u5EA6\u689D\u586B\u5145\uFF0C\u6DE1\u8272\u7A7A\u5FC3\u65B9\u584A\u8868\u793A\u7121\u8CC7\u6599\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u6216\u8272\u584A\u53EF\u67E5\u770B\u5404\u968E\u6BB5\u72C0\u614B\u8207\u9032\u5EA6\u3002</p>
        </div>
      </section>`}).join("")}</div>`:'<div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u8655\u7406\u6642\u9593\u8868\u3002</div>'}function sf(e){return e.judgment_stats&&typeof e.judgment_stats=="object"?e.judgment_stats:{judgment_total:(e.raw_backups?.totals||{}).row_count,financial_total:(e.database||{}).judgment_count}}function gd(e,t=new Set){return`${Gg(e)}
    ${Hg(e)}
    ${tf(e)}
    ${zg(e)}
    ${Ug(e)}`}function af(e,t){return`<div class="report-card processing-card">
    <div class="report-section">
      ${Fe({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u8655\u7406\u72C0\u614B",text:r(e||"\u672A\u77E5\u932F\u8AA4")})}
      ${t?`<p class="processing-section-sub">\u4E0A\u6B21\u6210\u529F\u66F4\u65B0\uFF1A${r(_e(t.generated_at))}\u3002\u756B\u9762\u4E0A\u6C92\u6709\u986F\u793A\u66FF\u4EE3\u6216\u63A8\u6E2C\u7684\u9032\u5EA6\u3002</p>`:""}
      <div class="processing-error-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-processing-action="refresh">
          ${g("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
  </div>`}function nf(e,t){if(e.nodeType!==t.nodeType||e.nodeName!==t.nodeName){e.replaceWith(t.cloneNode(!0));return}if(e.nodeType===Node.TEXT_NODE){e.nodeValue!==t.nodeValue&&(e.nodeValue=t.nodeValue);return}if(e.nodeType===Node.ELEMENT_NODE){for(let s of[...e.attributes])t.hasAttribute(s.name)||e.removeAttribute(s.name);for(let s of[...t.attributes])e.getAttribute(s.name)!==s.value&&e.setAttribute(s.name,s.value);t.hasAttribute("data-preserve-children")||wd(e,t)}}function wd(e,t){let s=[...e.childNodes],a=[...t.childNodes],n=Math.min(s.length,a.length);for(let i=0;i<n;i+=1)nf(s[i],a[i]);for(let i=n;i<s.length;i+=1)s[i].remove();for(let i=n;i<a.length;i+=1)e.appendChild(a[i].cloneNode(!0))}function $n(e,t){let s=document.createElement("template");s.innerHTML=t,wd(e,s.content)}var rf={overview:"activity",law_download:"layers",order_download:"file",judgment_download:"download",judgment_import:"database",judgment_parquet:"cube",index_versions:"brain",normalize_courts:"filter",backfill_law_articles:"history"};function of(e){let s=(Array.isArray(e.workflows)?e.workflows:[]).map(n=>{let i=n.active_run||null,o=i||n.last_run||null;return{...n,activeRun:i,lastRun:o,status:i?i.status||"running":n.update_available&&!jr(n.id)?"update":o?.status||"idle"}}),a=s.find(n=>n.id==="judgment_parquet");return[{id:"overview",label:"\u8655\u7406\u7E3D\u89BD",description:"\u76EE\u524D\u6D41\u7A0B\u3001\u58D3\u7E2E\u6A94\u8207\u6700\u8FD1\u57F7\u884C\u7D00\u9304",status:e.status||"idle",activeRun:null,lastRun:null},...s.filter(n=>n.id!=="judgment_parquet"),...a?[a]:[]]}function cf(e){let t=Number(e.pending_count)||0,s=e.update_available&&!jr(e.id),a=Number(e.update_count)||(s?t:0);if(!(s&&a>0&&!e.activeRun))return cs(e.status);let i=[e.update_message||`${e.update_origin||"\u66F4\u65B0\u5075\u6E2C"}\u627E\u5230 ${d(a)} \u9805\u53EF\u66F4\u65B0\u5167\u5BB9`,e.update_origin?`\u4F86\u6E90\uFF1A${e.update_origin}`:"",e.update_mechanism?`\u6A5F\u5236\uFF1A${e.update_mechanism}`:""].filter(Boolean).join(" \xB7 ");return`<span class="badge badge-warn badge-mono processing-update-count" title="${r(i)}">${g(e.id==="judgment_import"?"download":"refresh",10)}${d(a)}</span>`}function Lr(e){for(let t of of(e)){let s=document.querySelector(`[data-processing-badge="${t.id}"]`);s&&(s.innerHTML=cf(t));let a=document.querySelector(`[data-nav-group="processing"] [data-nav-tab="${t.id}"]`);a&&t.description&&(a.title=t.description)}}function lf(e){if(!e)return'<div class="processing-workflow-empty">\u5C1A\u672A\u57F7\u884C\u3002\u6309\u4E0B\u53F3\u5074\u6309\u9215\u958B\u59CB\u3002</div>';let t=e.meta||{};return`<div class="processing-workflow-run">
    <div class="processing-workflow-run-head">
      ${cs(e.status)}
      <span class="mono">${r(e.id||"\u2014")}</span>
    </div>
    <div class="processing-workflow-run-grid">
      <span>\u958B\u59CB</span><strong>${r(_e(e.started_at))}</strong>
      <span>\u8017\u6642</span><strong>${Me(e.duration_ms)}</strong>
      <span>\u8A0A\u606F</span><strong>${r(e.message||"\u2014")}</strong>
      ${t.log_path?`<span>\u65E5\u8A8C</span><strong class="mono">${r(t.log_path)}</strong>`:""}
    </div>
  </div>`}function wn(e){return`${e.year}-${String(e.month_no).padStart(2,"0")}`}function _d(e){let t={green:"\u6700\u65B0\u7248",gray:"\u820A\u7248",red:"\u7F3A\u5931"},s=e.status||"red";return[wn(e),t[s]||s,e.latest_fileset_id?`fileset ${e.latest_fileset_id}`:"",e.filename||"",e.local_filename&&e.local_filename!==e.filename?`\u672C\u6A5F\uFF1A${e.local_filename}`:""].filter(Boolean).join(" \xB7 ")}function kd(e){if(!e.download_url)return"";let t=wn(e);return`<a class="judgment-month-download" href="${r(Xt(qt(e.download_url)))}" target="_blank" rel="noreferrer" title="\u4E0B\u8F09 ${t} \u5224\u6C7A" aria-label="\u4E0B\u8F09 ${t} \u5224\u6C7A">${g("download",11)}</a>`}function df(e){let t=e.status||"red";return`<td class="judgment-month is-${r(t)}" data-judgment-month-key="${r(wn(e))}" title="${r(_d(e))}"><span>${e.month_no}</span>${kd(e)}</td>`}function uf(e){return e?.off_hours_enabled===!0}function Sd(e){return`\u7DA0\u8272\uFF1A\u6700\u65B0\u7248\u5DF2\u4E0B\u8F09\u5230 raw_rar\uFF1B\u7070\u8272\uFF1A\u672C\u6A5F\u4ECD\u662F\u820A\u7248\uFF0C\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u6703\u66F4\u65B0\uFF1B\u7D05\u8272\uFF1A\u8A72\u6708\u4EFD\u7F3A\u5C11\u5224\u6C7A\u8CC7\u6599\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u958B\u555F\u4E0B\u8F09\u9023\u7D50\uFF08${uf(e)?"\u975E API \u6642\u6BB5\u4E5F\u53EF\u4E0B\u8F09\uFF0C\u5EFA\u8B70\u4E00\u6B21\u53EA\u4E0B\u8F09\u4E00\u500B\u6A94\u6848":"\u4E0B\u8F09\u9023\u7D50\u50C5\u5728 00:00\u201306:00 API \u6642\u6BB5\u53EF\u7528"}\uFF09\u3002\u5F85\u88DC\u9F4A\u6708\u4EFD\u6703\u512A\u5148\u4E0B\u8F09\uFF0C\u5168\u90E8\u88DC\u9F4A\u5F8C\u624D\u7531\u6700\u65B0\u6708\u4EFD\u5F80\u56DE\u9A57\u8B49\u65E2\u6709\u6A94\u6848\uFF1B\u4E2D\u65B7\u7684\u4E0B\u8F09\u6703\u4FDD\u7559 .part\uFF0C\u4F3A\u670D\u5668\u652F\u63F4 Range \u6642\u7E8C\u50B3\uFF0C\u5426\u5247\u5F9E\u96F6\u91CD\u65B0\u4E0B\u8F09\u3002\u9996\u6B21\u5B8C\u6574\u540C\u6B65\u53EF\u80FD\u9700\u4E0B\u8F09\u6578\u767E\u500B\u6708\u4EFD\uFF0C\u9810\u8A2D\u975E\u6642\u6BB5\u4E5F\u53EF\u7E8C\u50B3\uFF1B\u56B4\u683C\u6A21\u5F0F\u6703\u5728 00:00\u201306:00 \u4EE5\u5916\u505C\u6B62\u3002`}var pf={completed:"\u5B8C\u6210",window_closed:"API \u6642\u6BB5\u7D50\u675F",deadline:"\u63A5\u8FD1 06:00\uFF0C\u4FDD\u7559\u5F85\u4E0B\u8F09\u6708\u4EFD",verification_window_closed:"API \u6642\u6BB5\u7D50\u675F\uFF0C\u9A57\u8B49\u9032\u5EA6\u5DF2\u4FDD\u7559",verification_deadline:"\u63A5\u8FD1 06:00\uFF0C\u9A57\u8B49\u9032\u5EA6\u5DF2\u4FDD\u7559",errors:"\u90E8\u5206\u6708\u4EFD\u4E0B\u8F09\u5931\u6557\uFF0C\u4E0B\u6B21\u91CD\u8A66",pending:"\u4ECD\u6709\u5F85\u4E0B\u8F09\u6708\u4EFD",check_only:"\u50C5\u6AA2\u67E5\uFF0C\u672A\u4E0B\u8F09",incremental:"\u589E\u91CF\u6AA2\u67E5\u5B8C\u6210",status_only:"\u50C5\u66F4\u65B0\u6708\u4EFD\u72C0\u614B",running:"\u57F7\u884C\u4E2D"};function _o(e){let t=e?.backfill||{},s=t.verification||{},a=t.last_run||{},n=Number(t.pending_count)||0,i=Number(t.failure_count)||0,o=String(t.resume_from_month||""),c="\u9A57\u8B49\uFF1A\u672A\u958B\u59CB";s.status==="completed"?c="\u9A57\u8B49\u5B8C\u6210":s.next_month?c=`\u9A57\u8B49\u7E8C\u50B3 ${s.next_month}`:s.status==="in_progress"&&(c="\u9A57\u8B49\u9032\u884C\u4E2D");let l=String(a.stop_reason||""),u=l?`\u4E0A\u6B21\u505C\u6B62\uFF1A${pf[l]||l}`:"";return{pending:n,failures:i,resume:o,verificationText:c,lastText:u}}function mf(e){let t=_o(e),s=t.pending>0?`\u5F85\u88DC\u9F4A ${d(t.pending)} \u500B\u6708${t.failures>0?`\uFF08${d(t.failures)} \u500B\u5931\u6557\uFF09`:""}`:"\u5F85\u88DC\u9F4A 0 \u500B\u6708";return`<div class="judgment-backfill" data-judgment-backfill>
    <span class="badge ${t.pending>0?"badge-danger":"badge-ok"}" data-judgment-backfill-pending>${s}</span>
    <span class="badge badge-neutral" data-judgment-backfill-resume ${t.resume&&t.pending>0?"":"hidden"}>\u5F9E ${r(t.resume)} \u7E8C\u50B3</span>
    <span class="badge badge-info" data-judgment-backfill-verification>${r(t.verificationText)}</span>
    <span class="muted" data-judgment-backfill-last ${t.lastText?"":"hidden"}>${r(t.lastText)}</span>
  </div>`}function gf(e,t){let s=_o(t),a=e.querySelector("[data-judgment-backfill-pending]");a&&(a.textContent=s.pending>0?`\u5F85\u88DC\u9F4A ${d(s.pending)} \u500B\u6708${s.failures>0?`\uFF08${d(s.failures)} \u500B\u5931\u6557\uFF09`:""}`:"\u5F85\u88DC\u9F4A 0 \u500B\u6708",a.classList.toggle("badge-danger",s.pending>0),a.classList.toggle("badge-ok",s.pending===0));let n=e.querySelector("[data-judgment-backfill-resume]");if(n){let c=!!s.resume&&s.pending>0;n.hidden=!c,n.textContent=c?`\u5F9E ${s.resume} \u7E8C\u50B3`:""}let i=e.querySelector("[data-judgment-backfill-verification]");i&&(i.textContent=s.verificationText);let o=e.querySelector("[data-judgment-backfill-last]");o&&(o.hidden=!s.lastText,o.textContent=s.lastText)}function ko(){return'<div class="judgment-months-loading"><span class="spinner"></span><span>\u8B80\u53D6\u6708\u4EFD\u4E0B\u8F09\u72C0\u614B\u2026</span></div>'}function ff(e){if(e?.loading&&!e?.months?.length)return ko();if(e?.error&&!e?.months?.length)return Fe({tone:"danger",title:"\u6708\u4EFD\u72C0\u614B\u8B80\u53D6\u5931\u6557",text:r(e.error)});let t=Array.isArray(e?.months)?e.months:[];if(!t.length)return'<div class="processing-empty">\u5C1A\u672A\u6709\u6708\u4EFD\u72C0\u614B\uFF1B\u8ACB\u5148\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u3002</div>';let s=new Map(t.map(o=>[wn(o),o])),n=[...new Set(t.map(o=>o.year))].sort((o,c)=>c-o).map(o=>{let c=Array.from({length:12},(l,u)=>{let v=s.get(`${o}-${String(u+1).padStart(2,"0")}`);return v?df(v):`<td class="judgment-month is-empty"><span>${u+1}</span></td>`}).join("");return`<tr><th scope="row">${o}</th>${c}</tr>`}).join(""),i=e.summary||{};return`<div class="judgment-months">
    <div class="judgment-months-meta">
      <span class="badge badge-ok" data-judgment-summary="green">\u6700\u65B0\u7248 ${d(i.green||0)}</span>
      <span class="badge badge-neutral" data-judgment-summary="gray">\u820A\u7248 ${d(i.gray||0)}</span>
      <span class="badge badge-danger" data-judgment-summary="red">\u7F3A\u5931 ${d(i.red||0)}</span>
      <span class="muted" data-judgment-total>\u5171 ${d(e.total_months||t.length)} \u500B\u6708</span>
    </div>
    ${mf(e)}
    <div class="judgment-months-scroll">
      <table class="judgment-months-table">
        <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(o,c)=>`<th scope="col">${c+1}</th>`).join("")}</tr></thead>
        <tbody>${n}</tbody>
      </table>
    </div>
    <p class="judgment-months-hint" data-judgment-hint>${r(Sd(e))}</p>
  </div>`}function bf(e,t){let s=Array.isArray(t?.months)?t.months:[],a=t.summary||{},n={green:"\u6700\u65B0\u7248",gray:"\u820A\u7248",red:"\u7F3A\u5931"};e.querySelectorAll("[data-judgment-summary]").forEach(c=>{let l=c.dataset.judgmentSummary||"";c.textContent=`${n[l]||l} ${d(a[l]||0)}`});let i=e.querySelector("[data-judgment-total]");i&&(i.textContent=`\u5171 ${d(t.total_months||s.length)} \u500B\u6708`),gf(e,t);let o=e.querySelector("[data-judgment-hint]");if(o){let c=Sd(t);o.textContent!==c&&(o.textContent=c)}for(let c of s){let l=wn(c),u=e.querySelector(`[data-judgment-month-key="${l}"]`);if(!u)continue;let v=c.status||"red";u.classList.contains(`is-${v}`)||(u.classList.remove("is-green","is-gray","is-red","is-empty"),u.classList.add(`is-${v}`));let h=_d(c);u.title!==h&&(u.title=h);let b=u.querySelector(".judgment-month-download");if(c.download_url){let p=qt(c.download_url);b?b.getAttribute("href")!==p&&(b.href=p):u.insertAdjacentHTML("beforeend",kd(c))}else b&&b.remove()}}function vf(e){let t=Array.isArray(e)?e:[];return t.length?`<div class="processing-workflow-history">
    ${t.map(s=>`<div class="processing-workflow-history-row">
          <span class="processing-workflow-history-status">${cs(s.status||"idle")}</span>
          <span class="mono">${r(_e(s.started_at))}</span>
          <span class="mono">${r(Me(s.duration_ms||0))}</span>
          <span class="processing-workflow-history-message">${r(s.message||"\u2014")}</span>
        </div>`).join("")}
  </div>`:'<div class="processing-workflow-empty">\u5C1A\u7121\u57F7\u884C\u7D00\u9304\u3002</div>'}function hf(e){let t=Array.isArray(e.update_history)?e.update_history:[];if(!t.length)return'<div class="processing-workflow-empty">\u5C1A\u7121\u7248\u672C\u6AA2\u67E5\u7D00\u9304\u3002</div>';let s={up_to_date:["\u5DF2\u662F\u6700\u65B0","badge-ok"],update_available:["\u6709\u66F4\u65B0","badge-warn"],error:["\u6AA2\u67E5\u5931\u6557","badge-danger"]};return`<div class="processing-workflow-history">
    ${t.map(a=>{let[n,i]=s[a.status]||[a.status||"\u672A\u77E5","badge-neutral"],o=a.remote_content_length!=null?Oe(a.remote_content_length):"\u2014",c=a.local_version_id?`v${a.local_version_id}`:"\u2014";return`<div class="processing-workflow-history-row">
          <span class="badge ${i}">${r(n)}</span>
          <span class="mono">${r(_e(a.checked_at))}</span>
          <span class="mono">\u9060\u7AEF ${r(o)}</span>
          <span class="mono">\u672C\u5730 ${r(c)}</span>
          <span class="processing-workflow-history-message">${r(a.message||"\u2014")}</span>
        </div>`}).join("")}
  </div>`}function xd(e){let t=String(e.key||""),s=ra(e.status);return[`data-stage-key="${r(t)}"`,`data-stage-label="${r(e.label||t)}"`,`data-stage-color="${r(hd(e))}"`,`data-stage-status-key="${r(e.status||"idle")}"`,`data-stage-status="${r(s.label)}"`,`data-stage-percent="${r(Ct(e.percent))}"`,`data-stage-counts="${r(yo(e))}"`,`data-stage-duration="${r(wa(e.duration_ms||0))}"`,`data-stage-contribution="${r(Ct(e.contribution_percent))}"`,`data-stage-message="${r(e.message||"")}"`].join(" ")}function $f(e,t=Date.now()){let s=String(e.status||"idle"),a=Number(e.duration_ms)||0,n=Date.parse(e.started_at||"");if(s==="running"&&Number.isFinite(n))return Math.max(a,t-n);if(a>0)return a;let i=Date.parse(e.finished_at||"");return Number.isFinite(n)&&Number.isFinite(i)?Math.max(0,i-n):0}function Ad(e){if(e.key!=="filter")return null;let t=Number(e.financial_processed),s=Number(e.financial_matched);return e.financial_processed===null||e.financial_processed===void 0||!Number.isFinite(t)||!Number.isFinite(s)||t<=0?null:{processed:t,matched:s,percent:Math.round(s/t*100)}}function yf(e){let t=String(e.status||"idle"),s=[],a=Number(e.total);if(e.key==="postgres"&&["success","no_change"].includes(t)&&Number.isFinite(a)&&a>0)s.push(`\u7E3D\u8A08 ${d(a)} \u7B46`);else{let i=yo(e);i!=="\u2014"&&s.push(i)}let n=Ad(e);return n&&s.push(`\u91D1\u878D\u4F54\u6BD4 ${n.percent}%`),s.join(" \xB7 ")}function wf(e,t){let s=String(e.status||"idle"),a=[],n=(l,u,{always:v=!1}={})=>{let h=u==null?"":String(u).trim();!v&&!h||a.push(`<span class="rag-wf-detail"><span>${r(l)}</span><strong>${r(h||"\u2014")}</strong></span>`)};n("\u72C0\u614B",ra(s).label,{always:!0}),n("\u958B\u59CB",e.started_at?_e(e.started_at):"\u2014",{always:!0}),n("\u7D50\u675F",e.finished_at?_e(e.finished_at):"\u2014",{always:!0}),n("\u8017\u6642",t,{always:!0}),n("\u9032\u5EA6",Ct(e.percent),{always:!0});let i=yo(e),o=["extract","raw_parquet"].includes(String(e.key||""));n(o?"\u7D2F\u8A08\u8CC7\u6599\u91CF":"\u8CC7\u6599\u91CF",i!=="\u2014"?i:"");let c=Ad(e);return c&&(n("\u91D1\u878D\u6848\u4EF6",`${d(c.matched)} \u7B46`),n("\u5168\u90E8\u6848\u4EF6",`${d(c.processed)} \u7B46`),n("\u91D1\u878D\u4F54\u6BD4",`${c.percent}%`)),n("\u6574\u9AD4\u5360\u6BD4",Ct(e.contribution_percent)),s==="failed"||s==="stale"?(n("\u539F\u56E0",e.error||e.message||"\u968E\u6BB5\u57F7\u884C\u5931\u6557\u3002"),n("\u5EFA\u8B70",e.resolution||"\u67E5\u770B .run \u76EE\u9304\u4E2D\u7684\u6700\u65B0\u65E5\u8A8C\u53D6\u5F97\u5B8C\u6574 traceback\uFF0C\u4FEE\u6B63\u5F8C\u91CD\u65B0\u57F7\u884C\u6B64\u6D41\u7A0B\u3002")):n("\u8AAA\u660E",e.message),a.join("")}function _f(e){let t=e.progress||{},s=Array.isArray(t.stages)?t.stages:[];if(!s.length)return`<section class="report-card processing-card processing-workflow-progress-card" data-workflow-progress>
      <div class="side-card-head">
        <span class="side-card-title">${g("activity",14)}\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u57F7\u884C\u6B64\u6D41\u7A0B\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u986F\u793A host/model\u3001Blue-Green \u5EFA\u7F6E\u8207\u5404\u968E\u6BB5\u9032\u5EA6\u3002</div>
    </section>`;let a=new Map(s.map(he=>[String(he.key||""),he])),n=a.get("ollama")||{},i=a.get("qdrant")||{},o=a.get("validate")||{},c=e.index_runtime||{},l=c.summary||{},u=c.copy||{},v=Number(c.index_prior_duration_ms||0),h=c.current||{},b=c.embedding||{},p=b.selected||{},m=b.active||{},y=Number(c.expected_count||l.total||i.total||0),_=Number(l.indexed??i.current??0),L=y>0?Math.min(100,_/y*100):i.status==="success"?100:0,M=Number(u.total||0),w=Number(u.copied||0),D=M>0?Math.min(100,w/M*100):u.status==="success"?100:0,Q=String(c.build_mode||""),N=String(t.run_status||""),ne=!!N&&!["running","success","no_change"].includes(N),ce=String(u.status||(Q==="reuse"?"pending":"skipped"));ne&&ce==="pending"&&(ce="stale");let ee=Number(u.duration_ms||0)/1e3,P=ee>0?w/ee:0,S=ce==="running"&&P>0&&M>w?(M-w)/P:null,C=Md(e,c,_),J=Ed(c,_,y,C),O=J?.remainingMs&&J.remainingMs>0?J.remainingMs/1e3:null,z=ce==="success"||ce==="skipped"||_>0||i.status==="success",oe=i.status==="success"?"success":z&&i.status||"pending",le=String(o.status||"pending"),B=le==="success"&&/alias 已切換/.test(String(o.message||"")),be=B?"success":le==="failed"?"failed":N==="running"?"pending":"skipped",ue=c.version_id?`v${String(c.version_id).padStart(3,"0")}`:"\u2014",Ee=m.host||p.host||m.url||p.url||"\u2014",Ie=m.port||p.port,Ne=Ie?`${Ee}:${Ie}`:String(Ee),Ue=m.model||p.model||c.model||"\u2014",ke=z&&h.month?`${Nr(h.month)}${h.preparing?"\uFF08\u6E96\u5099\u4E2D\uFF09":""}`:t.run_status==="running"?"\u6E96\u5099\u4E2D":"\u2014",k=String(h.phase||"")==="embedding"?"E \u65B0 embedding":String(h.phase||"")==="reuse"?"R \u91CD\u7528":"\u2014",A=(()=>{let he=Number(i.duration_ms)||0,We=Date.parse(i.started_at||"");if(i.status==="running"&&Number.isFinite(We))return Math.max(he,Date.now()-We);if(he>0)return he;let lt=Date.parse(i.finished_at||"");return Number.isFinite(We)&&Number.isFinite(lt)?Math.max(0,lt-We):0})(),E=[{key:"probe",label:"llama-server \u4E3B\u6A5F\uFF0F\u6A21\u578B\u6E2C\u8A66",caption:"\u4E3B\u6A5F\uFF0F\u6A21\u578B\u3001\u9023\u7DDA\u6E2C\u8A66",color:"#22c55e",status:n.status||"pending",percent:Number(n.percent)||0,current:Number(n.current)||0,total:Number(n.total)||0,unit:"\u53F0",duration_ms:n.duration_ms,started_at:n.started_at,finished_at:n.finished_at,extraDetails:[["\u4E3B\u6A5F",Ne],["\u6A21\u578B",Ue],["\u6E2C\u8A66\u4E3B\u6A5F",`${d(n.current||0)} / ${d(n.total||0)} \u53F0`]],detail:`${d(n.current||0)} / ${d(n.total||0)} \u53F0 \xB7 ${Ne} \xB7 ${Ue}`},{key:"version",label:"\u5EFA\u7ACB\uFF0F\u63A5\u7E8C Blue-Green \u7248\u672C",caption:"Blue-Green \u7248\u672C\u3001collection",color:"#06b6d4",status:c.version_id?"success":"pending",percent:c.version_id?100:0,current:c.version_id?1:0,total:1,unit:"\u968E\u6BB5",duration_ms:c.version_duration_ms,started_at:null,finished_at:null,extraDetails:[["\u7248\u672C",ue],["Collection",c.collection||"\u2014"],["\u6A21\u5F0F",Q||"\u2014"]],detail:`${ue} \xB7 ${c.collection||"\u2014"} \xB7 ${Q||"\u2014"}`},{key:"copy",label:"\u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF",caption:"\u820A collection \u5411\u91CF\u8907\u88FD",color:"#f59e0b",status:ce,percent:D,current:w,total:M,unit:"points",duration_ms:u.duration_ms,started_at:u.started_at,finished_at:u.finished_at,extraDetails:[["\u5DF2\u8907\u88FD",`${d(w)} points`],["\u7E3D points",d(M)],["\u7BC4\u570D","\u5168\u57DF points\uFF1B\u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE"],["\u8907\u88FD\u901F\u5EA6",P>0?`${P.toFixed(1)} points/\u79D2`:"\u2014"],u.resumed?["\u4F86\u6E90",`\u7E8C\u8DD1\u524D\u5B8C\u6210${u.resumed_from_run_id?`\uFF08${u.resumed_from_run_id}\uFF09`:""}`]:null,["\u9810\u4F30\u5269\u9918",S!==null?yn(S):"\u2014"]],detail:M>0?`${d(w)} / ${d(M)} points \xB7 \u820A collection \u5411\u91CF${u.resumed?" \xB7 \u7E8C\u8DD1\u524D\u5B8C\u6210":""}`:ce==="skipped"?"\u672C\u6B21\u4E0D\u9700\u8907\u88FD\u820A\u5411\u91CF":ce==="stale"?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u5B8C\u6210\u8907\u88FD":"\u7B49\u5F85\u820A collection \u8907\u88FD"},{key:"index",label:"\u91D1\u878D\u5224\u6C7A\u5411\u91CF\u7D22\u5F15",caption:"R \u85CD\uFF0FE \u7D2B\uFF1B\u672C\u6B21 run \u9032\u5EA6",color:"#a78bfa",barColor:k==="E \u65B0 embedding"?"#a78bfa":k==="R \u91CD\u7528"?"#3b82f6":"",status:oe,phaseKey:k==="R \u91CD\u7528"?"reuse":k==="E \u65B0 embedding"?"embedding":"",phaseLabel:oe==="running"?k:"",percent:L,current:_,total:y,unit:"\u7B46",duration_ms:z?i.duration_ms:0,extraDurationMs:v,started_at:z?i.started_at||c.started_at:null,finished_at:i.finished_at,extraDetails:[["\u5DF2\u7D22\u5F15",`${d(_)} / ${d(y)} \u7B46`],v>0?["\u524D\u6B21\u57F7\u884C",wa(v)]:null,v>0?["\u672C\u6B21\u57F7\u884C",wa(A)]:null,["\u91CD\u7528",d(l.reused)],["\u65B0 embedding",d(l.embedded)],["\u76EE\u524D\u6708\u4EFD",ke],["\u76EE\u524D\u6279\u6B21",k],["\u672C\u6279 R\uFF0FE",`R ${d(h.reused||0)} \xB7 E ${d(h.embedded||0)}`],["R \u5B9A\u7FA9","04 \u9010\u6708\u6383\u63CF\u6CBF\u7528\uFF1B03 \u8907\u88FD\u70BA\u5168\u57DF points"],["\u9810\u4F30\u5269\u9918",z&&O!==null?yn(O):"\u2014"]],htmlDetails:qf(c),detail:z?`${d(_)} / ${d(y)} \u7B46 \xB7 \u91CD\u7528 ${d(l.reused)} \xB7 \u65B0 embedding ${d(l.embedded)}${k==="\u2014"?"":` \xB7 ${k}`}`:"\u7B49\u5F85\u7248\u672C\u6E96\u5099\uFF08\u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\uFF09\u5B8C\u6210"},{key:"validate",label:"\u9A57\u8B49\u65B0\u7248\u672C",caption:"\u7B46\u6578\u3001\u7DAD\u5EA6\u3001payload",color:"#eab308",status:le,percent:le==="success"?100:0,current:null,total:null,duration_ms:o.duration_ms,started_at:o.started_at,finished_at:o.finished_at,extraDetails:[["\u9A57\u8B49\u8A0A\u606F",o.message||"\u7B49\u5F85\u7D22\u5F15\u5B8C\u6210"]],detail:o.message||(ne?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u9032\u884C\u9A57\u8B49\u3002":"\u7B49\u5F85\u7D22\u5F15\u5B8C\u6210\u5F8C\u9A57\u8B49\u7B46\u6578\u3001\u7DAD\u5EA6\u8207 payload\u3002")},{key:"activate",label:"\u5207\u63DB alias",caption:"judgments_current alias",color:"#3b82f6",status:be,percent:B?100:0,current:null,total:null,duration_ms:0,started_at:null,finished_at:null,extraDetails:[["\u76EE\u6A19 alias","judgments_current"]],detail:B?o.message:ne?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u5207\u63DB alias\u3002":"\u9A57\u8B49\u901A\u904E\u5F8C\u5207\u63DB judgments_current\u3002"}],K=E.filter(he=>he.status!=="skipped"),pe=K.length?K.reduce((he,We)=>he+We.percent,0)/K.length:0,re=E.filter(he=>he.status==="success").length,R=Ct(pe),F=Date.now(),G=he=>{let We=Number(he.extraDurationMs)||0,lt=Number(he.duration_ms)||0,it=Date.parse(he.started_at||"");if(he.status==="running"&&Number.isFinite(it))return We+Math.max(lt,F-it);if(lt>0)return We+lt;let dt=Date.parse(he.finished_at||"");return We+(Number.isFinite(it)&&Number.isFinite(dt)?Math.max(0,dt-it):0)},se=E.map(he=>{let We=G(he);return{...he,computedDuration:We,drawable:!["skipped","pending"].includes(he.status)}}),Y=Math.max(se.reduce((he,We)=>he+(We.drawable?We.computedDuration:0),0),Number(t.duration_ms)||0,1),W=1.25,ve=se.map(he=>he.drawable?Math.max(he.computedDuration/Y*100,W):0),ge=ve.reduce((he,We)=>he+We,0),Ve=ge>100?100/ge:1,nt=0,yt=se.map((he,We)=>{let lt=ve[We]*Ve,it=lt>0?{start:nt,width:lt}:null;return it&&(nt+=lt),{...he,bar:it}}).map((he,We)=>{let lt=[`is-${he.status}`,he.status==="failed"||he.status==="stale"?"is-error":"",["pending","skipped"].includes(he.status)?"is-missing":"",he.status==="running"?"is-running":""].filter(Boolean).join(" "),it=["pending","skipped"].includes(he.status)?"\u2014":wa(he.computedDuration),dt=he.status==="running"?` \xB7 ${Ct(he.percent)}`:"",$e=he.phaseLabel?`<span class="index-wf-phase is-${r(he.phaseKey||"unknown")}">${r(he.phaseLabel)}</span>`:"",Te="";if(he.bar){let wt=Math.max(0,Math.min(100,he.bar.start)),kt=Math.max(0,Math.min(100-wt,he.bar.width)),St=he.status==="success"?100:Math.max(0,Math.min(100,Number(he.percent)||0)),I=kt*St/100,U=kt-I,V=r(he.barColor||he.color);I>0&&(Te+=`<span class="rag-wf-bar index-wf-bar is-sequential" style="left:${wt.toFixed(3)}%;width:${I.toFixed(4)}%;top:0;height:12px;--bar-color:${V}" aria-hidden="true"></span>`),U>1e-4&&(Te+=`<span class="rag-wf-bar index-wf-bar is-hollow is-sequential" style="left:${(wt+I).toFixed(3)}%;width:${U.toFixed(4)}%;top:0;height:12px;--bar-color:${V}" aria-hidden="true"></span>`)}let Ge=[],He=(wt,kt)=>{kt==null||kt===""||Ge.push(`<span class="rag-wf-detail"><span>${r(wt)}</span><strong>${r(String(kt))}</strong></span>`)};He("\u72C0\u614B",ra(he.status).label),He("\u958B\u59CB",he.started_at?_e(he.started_at):"\u2014"),He("\u7D50\u675F",he.finished_at?_e(he.finished_at):"\u2014"),He("\u8017\u6642",it),He("\u9032\u5EA6",Ct(he.percent));for(let wt of he.extraDetails||[]){if(!wt)continue;let[kt,St]=wt;He(kt,St)}He("\u8AAA\u660E",he.detail);let Ut={...he,duration_ms:he.computedDuration,contribution_percent:K.length?(Number(he.percent)||0)/K.length:null,message:he.detail};return`<details class="rag-wf-stage index-wf-stage ${lt}" data-index-stage="${r(he.key)}"${fo.has(he.key)?" open":""} style="--stage-color:${r(he.color)}" ${xd(Ut)}>
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="index-wf-step">${String(We+1).padStart(2,"0")}</span> ${r(he.label)}</strong><small>${r(he.caption||"")}</small></span>
            </span>
            <span class="rag-wf-stage-meta">${r(it)}${r(dt)}${$e?` \xB7 ${$e}`:""} \xB7 ${r(ra(he.status).label)} <span class="rag-wf-chevron">${g("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px">${Te}</span>
        </summary>
        <div class="rag-wf-details">${Ge.join("")}${he.htmlDetails||""}</div>
      </details>`}).join("");return`<section class="report-card processing-card processing-workflow-progress-card index-wf-card" data-workflow-progress>
    <div class="side-card-head">
      <span class="side-card-title">${g("activity",14)}\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</span>
      <span class="badge ${t.run_status==="running"?"badge-info":"badge-neutral"}">${d(re)} / ${d(K.length)} \u968E\u6BB5</span>
    </div>
    <div class="index-wf-summary">
      <span>\u6574\u9AD4 <strong class="mono">${R}</strong></span>
      <span>\u7248\u672C <strong class="mono">${r(ue)}</strong></span>
      <span>Collection <strong class="mono">${r(c.collection||"\u2014")}</strong></span>
      <span>\u6A21\u5F0F <strong>${r(Q||"\u2014")}</strong></span>
      <span>Host <strong class="mono">${r(Ne)}</strong></span>
      <span>Model <strong class="mono">${r(Ue)}</strong></span>
      <span>\u76EE\u524D <strong>${r(ke)}</strong></span>
    </div>
    <div class="index-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${Y>0?r(wa(Y)):"\u2014"}</span>
      </div>
      <div class="rag-wf-legend index-wf-are-legend" aria-label="\u5224\u6C7A\u7D22\u5F15 R\uFF0FE \u984F\u8272\u5716\u4F8B">
        <span><i class="is-reuse"></i>R \u672C\u6B21\u6CBF\u7528\uFF0804 \u85CD\uFF09</span>
        <span><i class="is-embed"></i>E \u65B0 embedding\uFF0804 \u7D2B\uFF09</span>
        <span><i class="is-hollow"></i>04 \u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
      </div>
      <div class="rag-wf-stages">${yt}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7684\u7D50\u675F\u5373\u4E0B\u4E00\u968E\u6BB5\u7684\u958B\u59CB\uFF1B\u5DF2\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u9032\u884C\u4E2D\u6216\u672A\u5B8C\u6210\u968E\u6BB5\u53EA\u8457\u8272\u5DF2\u5B8C\u6210\u6BD4\u4F8B\uFF0C\u5176\u9918\u672A\u5B8C\u6210\u5340\u6BB5\u4EE5\u540C\u8272 25% \u6DFA\u8272\u8868\u793A\uFF0C\u7B49\u5F85\u968E\u6BB5\u4FDD\u7559\u7A7A\u5FC3\u8ECC\u9053\u3001\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\u3002\u6975\u77ED\u968E\u6BB5\u6703\u4EE5\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u5448\u73FE\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u9032\u5EA6\u8207\u8A73\u7D30\u6578\u64DA\u3002</p>
    </div>
    <div class="index-wf-overall">
      <div class="index-wf-overall-head">
        <span>\u6574\u9AD4\u9032\u5EA6</span>
        <span class="mono">${R}</span>
      </div>
      <div class="index-wf-overall-track">
        <span style="width:${Math.max(0,Math.min(100,pe)).toFixed(1)}%"></span>
      </div>
    </div>
  </section>`}function kf(e){if(e.id==="index_versions")return _f(e);let t=e.progress||{},s=Array.isArray(t.stages)?t.stages:[];if(!s.length)return`<section class="report-card processing-card processing-workflow-progress-card" data-workflow-progress>
      <div class="side-card-head">
        <span class="side-card-title">${g("activity",14)}\u6D41\u7A0B\u9032\u5EA6</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u57F7\u884C\u6B64\u6D41\u7A0B\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u986F\u793A\u5404\u968E\u6BB5\u8207\u6574\u9AD4\u9032\u5EA6\u3002</div>
    </section>`;let a=Date.now(),n=s.map(B=>{let be=String(B.status||"idle");return{...B,status:be,computedDuration:$f(B,a),drawable:!["pending","skipped","idle"].includes(be)}}),i=n.filter(B=>B.status!=="skipped"),o=n.filter(B=>B.drawable).reduce((B,be)=>B+be.computedDuration,0),c=Math.max(o,Number(t.duration_ms)||0,1),l=n.some(B=>B.computedDuration>0),u=1.25,v=n.map(B=>B.drawable?Math.max(B.computedDuration/c*100,u):0),h=v.reduce((B,be)=>B+be,0),b=h>100?100/h:1,p=0,m=n.map((B,be)=>{let ue=v[be]*b,Ee=B.drawable?{start:p,width:ue}:null;return Ee&&(p+=ue),{...B,bar:Ee}}),y=n.filter(B=>["success","no_change"].includes(B.status)).length,_=n.find(B=>B.status==="running"),L=n.filter(B=>B.status==="running").length,M=n.filter(B=>["pending","idle"].includes(B.status)).length,w=n.filter(B=>B.status==="skipped").length,D=i.length||Number(t.total_stages)||0,Q=t.overall_percent,N=Q==null||Q===""?null:Number(Q),ne=Number.isFinite(N)?Ct(N):"\u2014",ce=l?wa(c):"\u2014",ee=String(t.run_status||""),P=ee?ra(ee).label:"\u2014",S=_&&(_.label||_.key)||"\u2014",C=n.map(B=>Date.parse(B.started_at||"")).filter(B=>Number.isFinite(B)),J=n.map(B=>Date.parse(B.finished_at||"")).filter(B=>Number.isFinite(B)),O=C.length?new Date(Math.min(...C)).toISOString():null,z=_?null:J.length?new Date(Math.max(...J)).toISOString():null,oe=m.map((B,be)=>{let ue=B.status,Ee=["failed","stale","interrupted"].includes(ue),Ie=[`is-${ue}`,Ee?"is-error":"",["pending","skipped","idle"].includes(ue)?"is-missing":"",ue==="running"?"is-running":""].filter(Boolean).join(" "),Ne=B.drawable?wa(B.computedDuration):"\u2014",Ue=ra(ue).label,ke=ue==="failed"?`\u539F\u56E0\uFF1A${String(B.error||B.message||"\u968E\u6BB5\u57F7\u884C\u5931\u6557\u3002").trim()}
\u5EFA\u8B70\uFF1A${String(B.resolution||"\u67E5\u770B .run \u76EE\u9304\u4E2D\u7684\u6700\u65B0\u65E5\u8A8C\u53D6\u5F97\u5B8C\u6574 traceback\uFF0C\u4FEE\u6B63\u5F8C\u91CD\u65B0\u57F7\u884C\u6B64\u6D41\u7A0B\u3002").trim()}`:"",k=ke?`<span class="badge badge-danger is-failure-tip" tabindex="0" aria-label="${r(ke)}" data-failure-tip="${r(ke)}"><span class="status-dot is-danger"></span>\u5931\u6557</span>`:r(Ue),A=hd(B),E=Ee?"var(--danger)":A,K=ue==="running"?` \xB7 ${Ct(B.percent)}`:"",pe="";if(B.bar){let Y=Math.max(0,Math.min(100,B.bar.start)),W=Math.max(0,Math.min(100-Y,B.bar.width)),ve=["success","no_change"].includes(ue)?100:Math.max(0,Math.min(100,Number(B.percent)||0)),ge=W*ve/100,Ve=W-ge;ge>0&&(pe+=`<span class="rag-wf-bar workflow-wf-bar is-sequential" style="left:${Y.toFixed(3)}%;width:${ge.toFixed(4)}%;top:0;height:12px;--bar-color:${r(E)}" aria-hidden="true"></span>`),Ve>1e-4&&(pe+=`<span class="rag-wf-bar workflow-wf-bar is-hollow is-sequential" style="left:${(Y+ge).toFixed(3)}%;width:${Ve.toFixed(4)}%;top:0;height:12px;--bar-color:${r(E)}" aria-hidden="true"></span>`)}let re=B.label||B.key||"\u968E\u6BB5",R=yf(B),F=`${re}\uFF1A${Ue}\uFF0C${ue==="running"?`\u9032\u5EA6 ${Ct(B.percent)}\uFF0C`:""}\u8017\u6642 ${Ne}`,G={...B,duration_ms:B.computedDuration,message:ke||B.message||R||""},se=`${e.id}:${B.key||be}`;return`<details class="rag-wf-stage workflow-wf-stage ${Ie}" data-workflow-wf-stage="${r(se)}"${bo.has(se)?" open":""} style="--stage-color:${r(A)}" ${xd(G)}>
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="workflow-wf-step">${String(be+1).padStart(2,"0")}</span> ${r(re)}</strong>${R?`<small>${r(R)}</small>`:""}</span>
            </span>
            <span class="rag-wf-stage-meta">${r(Ne)}${r(K)} \xB7 ${k} <span class="rag-wf-chevron">${g("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(F)}">${pe}</span>
        </summary>
        <div class="rag-wf-details">${wf(B,Ne)}</div>
      </details>`}).join(""),le=Fg[e.id]||"";return`<section class="report-card processing-card processing-workflow-progress-card workflow-wf-card" data-workflow-progress>
    <div class="side-card-head index-runtime-head workflow-wf-head">
      <span class="side-card-title">${g("activity",14)}\u6D41\u7A0B\u9032\u5EA6</span>
      <div class="index-runtime-metrics workflow-wf-metrics">
        <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u5168\u90E8\u968E\u6BB5\u7684\u6578\u91CF\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${y} / ${D}</strong></span>
        <span class="index-runtime-metric" title="\u76EE\u524D\u57F7\u884C\u4E2D\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u57F7\u884C\u4E2D</span><strong>${L}</strong></span>
        <span class="index-runtime-metric" title="\u5C1A\u672A\u958B\u59CB\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u7B49\u5F85</span><strong>${M}</strong></span>
        <span class="index-runtime-metric" title="\u672C\u6B21\u6D41\u7A0B\u4E0D\u9700\u8981\u57F7\u884C\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u7565\u904E</span><strong>${w}</strong></span>
        <span class="index-runtime-metric" title="\u5404\u968E\u6BB5\u8017\u6642\u5408\u8A08\u3002"><span>\u7E3D\u8017\u6642</span><strong>${r(ce)}</strong></span>
        <span class="index-runtime-metric" title="\u5404\u53C3\u8207\u968E\u6BB5\u5B8C\u6210\u6BD4\u4F8B\u7684\u5E73\u5747\u3002"><span>\u6574\u9AD4\u9032\u5EA6</span><strong>${ne}</strong></span>
      </div>
    </div>
    <div class="workflow-wf-summary">
      <span>\u57F7\u884C <strong>${r(P)}</strong></span>
      <span>\u958B\u59CB <strong>${O?r(_e(O)):"\u2014"}</strong></span>
      <span>\u7D50\u675F <strong>${_?"\u9032\u884C\u4E2D":z?r(_e(z)):"\u2014"}</strong></span>
      <span>\u76EE\u524D <strong>${r(S)}</strong></span>
      <span>Run <strong class="mono">${r(t.run_id||"\u2014")}</strong></span>
    </div>
    <div class="workflow-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${r(ce)}</span>
      </div>
      <div class="rag-wf-legend workflow-wf-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span><i class="is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="is-hollow-state"></i>\u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
        <span><i class="is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
        <span><i class="is-empty-state"></i>\u7B49\u5F85\uFF0F\u7565\u904E</span>
      </div>
      <div class="rag-wf-stages">${oe}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7684\u7D50\u675F\u5373\u4E0B\u4E00\u968E\u6BB5\u7684\u958B\u59CB\uFF1B\u5DF2\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u57F7\u884C\u4E2D\u6216\u672A\u5B8C\u6210\u968E\u6BB5\u53EA\u8457\u8272\u5DF2\u5B8C\u6210\u6BD4\u4F8B\uFF0C\u5176\u9918\u672A\u5B8C\u6210\u5340\u6BB5\u4EE5\u540C\u8272 25% \u6DFA\u8272\u8868\u793A\uFF0C\u7B49\u5F85\u968E\u6BB5\u4FDD\u7559\u7A7A\u5FC3\u8ECC\u9053\u3001\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\u3002\u6975\u77ED\u968E\u6BB5\u6703\u4EE5\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u5448\u73FE\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u9032\u5EA6\u8207\u8A73\u7D30\u6578\u64DA\u3002</p>
    </div>
    <div class="workflow-wf-overall">
      <div class="workflow-wf-overall-head">
        <span>\u6574\u9AD4\u9032\u5EA6</span>
        <span class="mono">${ne}</span>
      </div>
      <div class="workflow-wf-overall-track">
        <span style="width:${Math.max(0,Math.min(100,Number.isFinite(N)?N:0)).toFixed(1)}%"></span>
      </div>
    </div>
    ${le?`<p class="processing-workflow-scope-note">${g("info",12)}<span>${r(le)}</span></p>`:""}
  </section>`}function Nr(e){let t=String(e||"");return t.length===6?`${t.slice(0,4)}-${t.slice(4)}`:t||"\u2014"}function qd(e){return e?.scan_order==="issue_month"?"\u7D22\u5F15\u6383\u63CF\u9806\u5E8F\u4F9D\u6708\u4EFD\u7531\u820A\u5230\u65B0\uFF1B\u540C\u6708\u4EFD\u518D\u4F9D\u532F\u5165 ID\u3002":"\u6B64 run \u662F\u820A\u7248\u6383\u63CF\u9806\u5E8F\uFF08\u4F9D\u532F\u5165 ID\uFF0C\u975E\u6708\u4EFD\u9806\u5E8F\uFF09\uFF1B\u65B0 run \u624D\u6703\u7531\u6700\u820A\u6708\u4EFD\u958B\u59CB\u3002"}function Sf(e,t=!1){let s=Number(e?.reused),a=Number(e?.embedded);if(!Number.isFinite(s)||!Number.isFinite(a)||s<=0&&a<=0)return"";let n=[];if(s>0&&n.push(`<span class="index-current-phase is-reuse"
      title="R \xB7 \u6CBF\u7528\u65E2\u6709\u5411\u91CF\uFF0C\u672C\u6279 ${d(s)} \u7B46">
      <strong>R</strong><span>\u6CBF\u7528 ${d(s)} \u7B46</span>
    </span>`),a>0){let i=e.phase==="embedding"&&t?"\u8A08\u7B97\u4E2D":"\u65B0 embedding";n.push(`<span class="index-current-phase is-embed"
      title="E \xB7 \u672C\u6B21\u91CD\u65B0\u8A08\u7B97 embedding\uFF0C\u672C\u6279 ${d(a)} \u7B46">
      <strong>E</strong><span>${i} ${d(a)} \u7B46</span>
    </span>`)}return`<span class="index-current-phases" aria-label="\u672C\u6279\u6B21 R\uFF0FE \u52D5\u4F5C">
    <span class="index-current-phase-label">\u672C\u6279</span>
    ${n.join("")}
  </span>`}function xf(e){let t=Array.isArray(e.months)?e.months:[],s=new Map;for(let n of t){let i=String(n.month||"");if(!/^\d{6}$/.test(i))continue;let o=s.get(i);o||(o={total:0,processed:0},s.set(i,o)),o.total+=Number(n.total)||0,o.processed+=Number(n.processed)||0}let a=0;for(let n of s.values())n.total>0&&n.processed>=n.total&&(a+=1);return{completed:a,total:s.size}}function fd(e){let t=String(e||"").match(/(\d{8})Update/i);return t?Number(t[1]):0}function bs(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:0}function bd(e,t){let s=bs(t),a=bs(e);if(s<=0)return{processed:0,total:0,percent:null,fill:0,complete:!1,empty:!0,stateClass:"is-empty"};let n=Math.min(100,Math.round(a/s*1e3)/10),i=a>=s;return{processed:a,total:s,percent:n,fill:i?100:n,complete:i,empty:!1,stateClass:i?"is-complete":"is-incomplete"}}function Ld(e){let t=Array.isArray(e.months)?e.months:[],s=e.current||{},a=!!s.preparing&&e.scan_order==="issue_month",n=new Map;for(let i of t){let o=String(i.month||"");if(!/^\d{6}$/.test(o))continue;let c=Number(o.slice(4,6));if(c<1||c>12)continue;let l=n.get(o);l||(l={key:o,year:o.slice(0,4),monthNo:c,rows:[],archives:[],current:!1,preparing:!1,currentArchive:"",jid:""},n.set(o,l));let u=String(i.archive||"");l.rows.push({archive:u,total:bs(i.total),processed:bs(i.processed)}),u&&l.archives.push(u),!a&&s.month===o&&(!s.archive||s.archive===u)&&(l.current=!0,l.preparing=!!s.preparing,l.currentArchive=String(s.archive||u||""),l.jid=String(s.jid||""))}return n}function Af(e){let t=Ld(e),s=e.summary||{},a=e.copy||{},n=bs(s.total),i=bs(a.total),o=t.size,c=i>0?Math.min(i,n||i):0,l=i>0?Math.max(0,(n||i)-i):n,u=bs(s.reused),v=bs(s.embedded);return{totalMonths:o,reusePool:c,reused:u,reusePercent:c>0?Math.min(100,100*u/c):null,embedPool:l,embedded:v,embedPercent:l>0?Math.min(100,100*v/l):null}}function qf(e){let t=Af(e);if(!t.totalMonths)return"";let s=[],a=(n,i,o,c,l)=>{let u=c===null?0:Math.max(0,Math.min(100,c));s.push(`<div class="index-wf-are-row ${n}">
      <span class="index-wf-are-label"><i aria-hidden="true"></i>${r(i)}</span>
      <span class="index-wf-are-value">${r(o)}${l?`<small>${r(l)}</small>`:""}</span>
      <span class="index-wf-are-track" aria-hidden="true"><span style="width:${u.toFixed(1)}%"></span></span>
    </div>`)};return(t.reusePool>0||t.reused>0)&&a("is-reuse","R \u672C\u6B21\u6CBF\u7528",`${d(t.reused)} / ${d(t.reusePool)} \u7B46`,t.reusePercent,"04 \u9010\u6708\u6CBF\u7528"),t.embedPool>0?a("is-embed","E \u672C\u6B21\u65B0 embedding",`${d(t.embedded)} / ${d(t.embedPool)} \u7B46`,t.embedPercent,"E backlog"):a("is-embed is-complete","E \u672C\u6B21\u65B0 embedding","\u7121 E backlog",100,"\u4E0D\u9700\u65B0 embedding"),`<div class="index-wf-are-breakdown" aria-label="R\uFF0FE \u5206\u6D41">
    <div class="index-wf-are-head"><strong>R\uFF0FE \u5206\u6D41</strong><span>\u5169\u689D bar \u5404\u81EA\u4EE5\u81EA\u5DF1\u7684 total \u8A08\u7B97\uFF0C\u4E0D\u53EF\u76F8\u52A0\uFF1B\u7686\u70BA\u672C\u6B21 run\u3002</span></div>
    ${s.join("")}
  </div>`}function Lf(e){let t=e.current||{},s=!!e.coverage_only,a=e.active_archive_coverage||{},n=Ld(e);if(!n.size)return'<div class="processing-workflow-empty">\u5C1A\u7121\u53EF\u986F\u793A\u7684\u7D22\u5F15\u6708\u4EFD\uFF1B\u958B\u59CB\u7D22\u5F15\u5F8C\u6703\u4F9D\u6642\u9593\u5217\u51FA\u6708\u4EFD\u72C0\u614B\u3002</div>';let i={reuseComplete:0,reuseIncomplete:0,embedComplete:0,embedIncomplete:0};for(let p of n.values()){let m=[...p.rows].sort((z,oe)=>fd(oe.archive)-fd(z.archive)),y=m[0],_=m.length>1?m.slice(1):[y],M=(a[p.key]||{})[y.archive],w=bs(M?.total),D=bs(M?.processed),Q=w>0&&D>=w,N=_.reduce((z,oe)=>z+oe.total,0),ne=_.reduce((z,oe)=>z+oe.processed,0),ce=y.total,ee=y.processed,P=bd(ne,N),S=!s&&Q,O=bd(S?D:ee,S?w:ce);p.latest=y,p.baselineRows=_,p.reuseState=P,p.embedState=O,p.reuseComplete=P.complete,p.embedComplete=O.complete,p.embedNoBacklog=S,P.complete?i.reuseComplete+=1:i.reuseIncomplete+=1,O.complete?i.embedComplete+=1:i.embedIncomplete+=1}let c=[...new Set([...n.values()].map(p=>p.year))].sort((p,m)=>m.localeCompare(p)).map(p=>{let m=Array.from({length:12},(y,_)=>{let L=_+1,M=`${p}${String(L).padStart(2,"0")}`,w=n.get(M);if(!w)return`<td class="judgment-month is-empty"><span>${L}</span></td>`;let D=w.current&&e.run_status==="running",Q=C=>C.percent===null?"\u2014":`${C.percent}%`,N=C=>C.empty?"\u7121\u8CC7\u6599":C.complete?"\u5B8C\u6210":"\u672A\u5B8C\u6210",ne=String(t.phase||"")==="embedding"?"E \u65B0 embedding":String(t.phase||"")==="reuse"?"R \u91CD\u7528":"R\uFF0FE",ce=w.latest&&w.latest.total>0?`${(100*w.latest.processed/w.latest.total).toFixed(1)}%`:"\u2014",ee=w.current&&w.latest?`\u672C\u6B21 run ${ne} ${d(w.latest.processed)} / ${d(w.latest.total)}\uFF08${ce}\uFF09`:"",P=[`${w.year}-${String(w.monthNo).padStart(2,"0")}`,w.archives.join("\u3001")||"\u2014",`R \u672C\u6B21\u6CBF\u7528 ${d(w.reuseState.processed)} / ${d(w.reuseState.total)}\uFF08${Q(w.reuseState)}\uFF09\xB7 ${N(w.reuseState)}`,w.embedNoBacklog?`E \u7121 E backlog\uFF08latest archive \u5DF2\u7531 active \u7248\u672C\u8986\u84CB ${d(w.embedState.total)} \u7B46\uFF1B\u4E0D\u9700\u65B0 embedding\uFF09`:`E \u65B0 embedding ${d(w.embedState.processed)} / ${d(w.embedState.total)}\uFF08${Q(w.embedState)}\uFF09\xB7 ${N(w.embedState)}`,w.reuseComplete?"":"\u5F85\u5B8C\u6210\uFF1AR \u65E2\u6709\u5411\u91CF\u91CD\u7528",w.embedComplete?"":"\u5F85\u5B8C\u6210\uFF1AE \u65B0 embedding",ee,w.current?`${w.preparing?"\u6E96\u5099\u7D22\u5F15":D?"\u76EE\u524D\u7D22\u5F15":"\u6700\u5F8C\u7D22\u5F15"} \xB7 ${ne}${w.jid?` \xB7 ${w.jid}`:""}`:""].filter(Boolean).join(" \xB7 "),S=[["is-reuse",w.reuseState],["is-embed",w.embedState]].map(([C,J])=>`<span class="index-month-block ${C} ${J.stateClass}" style="--fill:${J.fill.toFixed(1)}%"></span>`).join("");return`<td class="judgment-month index-month index-month-are processing-month is-neutral${D?" is-current":""}" title="${r(P)}"${D?' aria-current="true"':""}><span class="index-month-number">${L}</span><span class="index-month-blocks" aria-hidden="true">${S}</span></td>`}).join("");return`<tr><th scope="row">${r(p)}</th>${m}</tr>`}).join(""),l=e.copy||{},u=bs(l.total),v=bs(l.copied),h=l.status==="success"?"\u5B8C\u6210":l.status==="running"?"\u57F7\u884C\u4E2D":l.status==="stale"?"\u4E2D\u6B62":"\u7B49\u5F85";return`<div class="judgment-months index-months">
    ${!s&&u>0?`<div class="index-copy-global-chip" title="03 \u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\u662F\u5168\u57DF points \u6E96\u5099\u968E\u6BB5\uFF0C\u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE\uFF1BR \u662F 04 \u9010\u6708\u6383\u63CF\u9032\u5EA6\u3002">
          <span class="badge badge-neutral">03 \u8907\u88FD\uFF08\u5168\u57DF\uFF09</span>
          <span class="mono">${d(v)} / ${d(u)} points</span>
          <span>\xB7 ${r(h)} \xB7 \u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE</span>
        </div>`:""}
    <div class="index-runtime-summary index-month-are-summary">
      <span title="R \u5B8C\u6210\uFF1A\u672C\u6B21 run \u5DF2\u8655\u7406\u5B8C\u6210\u7684\u6708\u4EFD\u6578\uFF1B\u5C1A\u672A\u6383\u5230\u7684\u6708\u4EFD\u4E0D\u5217\u5165\u5B8C\u6210\uFF1B\u4EE5\u6708\u4EFD\u8A08\u3002">R \u5B8C\u6210\u6708\u4EFD <strong class="mono">${d(i.reuseComplete)}</strong></span>
      <span title="R \u672A\u5B8C\u6210\uFF1A\u672C\u6B21 run \u5C1A\u672A\u5B8C\u6210 R \u7684\u6708\u4EFD\u6578\uFF1B\u5305\u542B\u5C1A\u672A\u6383\u5230\u7684\u5F8C\u7E8C\u6708\u4EFD\uFF1B\u4EE5\u6708\u4EFD\u8A08\u3002">R \u672A\u5B8C\u6210\u6708\u4EFD <strong class="mono">${d(i.reuseIncomplete)}</strong></span>
      <span title="E \u5B8C\u6210\uFF1Alatest archive \u5DF2\u5B8C\u6574\u8986\u84CB\u3001\u7121\u9700\u65B0 embedding \u7684\u6708\u4EFD\u6578\uFF1B\u5305\u542B\u672A\u8B8A\u66F4\u6708\u4EFD\uFF1B\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002">E \u5B8C\u6210\u6708\u4EFD <strong class="mono">${d(i.embedComplete)}</strong></span>
      <span title="E \u672A\u5B8C\u6210\uFF1Alatest archive \u4ECD\u6709\u5F85\u88DC\u65B0 embedding \u7684\u6708\u4EFD\u6578\uFF1B\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002">E \u672A\u5B8C\u6210\u6708\u4EFD <strong class="mono">${d(i.embedIncomplete)}</strong></span>
      <span>\u7E3D\u6708\u4EFD <strong class="mono">${d(n.size)}</strong></span>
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
        <tbody>${c}</tbody>
      </table>
    </div>
    <p class="judgment-months-hint">\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\u70BA R\uFF08\u672C\u6B21\u6CBF\u7528\u65E2\u6709\u5411\u91CF\uFF09\u3001E\uFF08\u672C\u6B21\u91CD\u65B0\u8A08\u7B97 embedding\uFF09\uFF0C\u5169\u683C\u90FD\u662F\u672C\u6B21 run \u7684\u9032\u5EA6\uFF1B\u5B8C\u6210\u70BA\u5BE6\u5FC3\uFF1B\u672A\u5B8C\u6210\u6642\u5DF2\u5B8C\u6210\u6BD4\u4F8B\u70BA\u5BE6\u8272\u3001\u5269\u9918\u5340\u6BB5\u70BA\u540C\u8272 25% \u6DFA\u8272\uFF0C\u56E0\u6B64 0% \u6642\u6574\u683C\u90FD\u662F\u6DFA\u8272\uFF1B\u7121\u8CC7\u6599\u624D\u662F\u6DE1\u8272\u7A7A\u5FC3\u3002\u6700\u65B0 archive \u5DF2\u88AB active collection \u5B8C\u6574\u8986\u84CB\uFF08\u7121 E backlog\uFF09\u7684\u672A\u8B8A\u66F4\u6708\u4EFD\uFF0CE \u53EF\u4F7F\u7528 active \u8986\u84CB\u986F\u793A\u5B8C\u6210\uFF1BR \u4E00\u5F8B\u4F7F\u7528\u672C\u6B21 run \u7684 processed\uFF0Ftotal\uFF0C\u5C1A\u672A\u6383\u5230\u7684\u5F8C\u7E8C\u6708\u4EFD\u7DAD\u6301 25% \u6DFA\u8272\u3002\u4ECD\u6709 E backlog \u7684\u6708\u4EFD\uFF0CR\uFF0FE \u90FD\u4F7F\u7528\u672C\u6B21 run \u7684 processed\uFF0Ftotal\u3002E \u7121 backlog \u6642\u82E5\u986F\u793A\u5BE6\u5FC3\uFF0Ctooltip \u6703\u6A19\u793A\u4E0D\u9700\u65B0 embedding\u300203 \u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\u662F\u5168\u57DF points \u6E96\u5099\u968E\u6BB5\uFF0C\u4E0D\u6703\u91CD\u8907\u756B\u6210\u6708\u4EFD\u5206\u683C\uFF1BR \u662F 04 \u9010\u6708\u6383\u63CF\u9032\u5EA6\u3002summary \u8207\u65B9\u584A\u4F7F\u7528\u540C\u4E00\u4EFD\u72C0\u614B\uFF0Csidebar \u66F4\u65B0 badge \u53E6\u4EE5 E backlog \u6708\u4EFD\u8A08\u3002\u540C\u4E00\u6708\u4EFD\u53EF\u80FD\u6709\u591A\u500B archive\uFF0CR \u4F7F\u7528\u8F03\u820A\u7684\u57FA\u7DDA archive\uFF0CE \u4F7F\u7528\u540D\u7A31\u4E2D\u66F4\u65B0\u65E5\u671F\u6700\u65B0\u7684 archive\uFF1B\u65B0\u820A archive \u4E0D\u6703\u76F8\u52A0\u3002E \u5B8C\u6210\uFF0F\u672A\u5B8C\u6210\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002${qd(e)}\u7DA0\u6846\u53EA\u6A19\u793A\u76EE\u524D\u6279\u6B21\u6240\u5728\u6708\u4EFD\u3002\u76EE\u524D\u7D22\u5F15\u6708\u4EFD\u4EE5\u5BE6\u7DDA\u5916\u6846\u6A19\u793A\uFF0Cpadding \u4E0D\u4F7F\u7528\u72C0\u614B\u5E95\u8272\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B R\uFF0FE \u9032\u5EA6\u8207\u76EE\u524D\u6848\u865F\u3002</p>
  </div>`}function Mf(e){let t=e.import_timeline||{},s=Array.isArray(t.months)?t.months:[];if(!s.length)return`<section class="report-card processing-card import-files-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("table",14)}\u532F\u5165\u6A94\u6848\u6642\u9593\u8868</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u5C1A\u672A\u53D6\u5F97\u5224\u6C7A\u4E0B\u8F09 manifest \u6216\u672C\u6A5F\u58D3\u7E2E\u6A94\uFF1B\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u5F8C\u6703\u986F\u793A\u6708\u4EFD\u72C0\u614B\u3002</div>
    </section>`;let a=new Map(s.map(b=>[String(b.month),b])),n=[...new Set(s.map(b=>b.year))].sort((b,p)=>p-b),i=["extract","raw_parquet","filter","postgres"],o=t.stage_labels||{},c=n.map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,L=`${b}${String(_).padStart(2,"0")}`,M=a.get(L);return wo({month:M,year:b,monthNo:_,stageOrder:i,stageLabels:o,stageStatuses:M?.import_stages||{},stageProgress:M?.import_stage_progress||{},overall:M?.import_overall||"empty",active:!!M?.active,processing:String(M?.month||"")===String(t.processing_month||""),workflowForStage:()=>"judgment_import",variant:"import"})}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join(""),l=t.summary||{},u=t.stage_summary||{},v=s.find(b=>b.active),h=v?`<div class="index-current-row">${yd({activeMonth:t.active_month||String(v.month||""),activeArchive:t.active_archive||v.active_archive||"",activePhase:t.active_phase||"",processingMonth:t.processing_month||"",processingArchive:t.processing_archive||"",stageLabels:o})}</div>`:"";return`<section class="report-card processing-card import-files-card" data-import-timeline="judgment">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${g("table",14)}\u532F\u5165\u6A94\u6848\u6642\u9593\u8868</span>
      ${Vg(t,s,u,l)}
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
          <tbody>${c}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\uFF1ARAR \u6AA2\u67E5\uFF0F\u89E3\u58D3\u7E2E\u3001\u539F\u59CB\u8CC7\u6599\u6AA2\u67E5\uFF0FParquet \u5099\u4EFD\u3001\u91D1\u878D\u6CD5\u898F\u7BE9\u9078\u3001PostgreSQL metadata\u3002\u5BE6\u5FC3\u65B9\u584A\u8868\u793A\u5B8C\u6210\uFF1B\u6709\u5F85\u66F4\u65B0\u6A94\u6848\u6642\uFF0C\u5C1A\u672A\u91CD\u505A\u7684\u56DB\u500B\u968E\u6BB5\u65B9\u683C\u4EE5\u6DFA\u6A58\uFF0F\u6DFA\u7D05\uFF0F\u6DFA\u7D2B\uFF0F\u6DFA\u85CD\u8868\u793A\uFF0C\u5B8C\u6210\u5F8C\u8F49\u70BA\u5BE6\u5FC3\u6DF1\u8272\uFF1B\u5C1A\u672A\u5B8C\u6210\u968E\u6BB5\u4EE5 25% \u6DFA\u8272\u8868\u793A\uFF1B\u57F7\u884C\u4E2D\u7684\u65B9\u584A\u4EE5\u5B8C\u6210\u8272\u5782\u76F4\u9032\u5EA6\u689D\u586B\u5145\uFF0C\u672A\u5B8C\u6210\u5340\u6BB5\u7DAD\u6301 25% \u6DFA\u8272\uFF1B\u6DE1\u8272\u7A7A\u5FC3\u65B9\u584A\u8868\u793A\u7121\u8CC7\u6599\u3002\u539F\u59CB\u8CC7\u6599\u968E\u6BB5\u6703\u5148\u6AA2\u67E5\u65E2\u6709 Parquet\uFF0C\u53EF\u6CBF\u7528\u6642\u4E0D\u91CD\u65B0\u5099\u4EFD\uFF1B\u7F3A\u5C11\u6642\u6703\u986F\u793A\u300C\u5EFA\u7ACB YYYY-MM \u5099\u4EFD\u300D\uFF0C\u5B8C\u6210\u5F8C\u986F\u793A\u300C\u5DF2\u5EFA\u7ACB\u5099\u4EFD\u300D\u3002\u7BE9\u9078\u8207 PostgreSQL \u968E\u6BB5\u6703\u986F\u793A\u76EE\u524D\u8655\u7406\u7684\u6708\u4EFD\u8207 archive\u3002\u5BE6\u7DDA\u6846\u6A19\u793A\u76EE\u524D\u532F\u5165\u6708\u4EFD\uFF1B\u82E5\u5BE6\u969B\u8655\u7406\u7684\u662F\u8F03\u820A\u6708\u4EFD\uFF0C\u8A72\u6708\u53E6\u4EE5\u865B\u7DDA\u6846\u6A19\u793A\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u56DB\u500B\u968E\u6BB5\u7684\u72C0\u614B\u3001\u672C\u6A5F\u58D3\u7E2E\u6A94\u8207\u5DF2\u532F\u5165\u6A94\u540D\u3002</p>
    </div>
  </section>`}function Md(e,t,s){let n=[t.run_id||e.active_run?.id||e.last_run?.id||"",t.version_id??"",t.collection||"",t.started_at||""].join("|"),i=Date.now(),o=od.get(n);if(!o){let b=Date.parse(t.started_at||""),p=Date.parse(t.finished_at||""),m=Date.parse(t.updated_at||"");t.run_status!=="running"&&Number.isFinite(b)&&(Number.isFinite(p)||Number.isFinite(m))?o={at:b,indexed:0}:o={at:i,indexed:Math.max(0,s)},od.set(n,o)}let c=Date.parse(t.finished_at||""),l=Date.parse(t.updated_at||""),u=t.run_status==="running"?i:Number.isFinite(c)?c:Number.isFinite(l)?l:i,v=Math.max(0,(u-Number(o.at||0))/1e3),h=Math.max(0,Number(s)-Number(o.indexed||0));return v<=0||h<=0?0:h/v}function wa(e){let t=Number(e);return!Number.isFinite(t)||t<0?"\u2014":t>=36e5?Td(t):Me(t)}function Td(e){if(!Number.isFinite(e)||e<0)return"\u2014";let t=Math.max(0,Math.round(e/1e3)),s=Math.floor(t/3600),a=Math.floor(t%3600/60),n=t%60,i=String(n).padStart(2,"0");return s>0?`${s}h ${String(a).padStart(2,"0")}m ${i}s`:a>0?`${a}m ${i}s`:`${n}s`}function Ed(e,t,s,a){let n=Date.parse(e.started_at||"");if(!Number.isFinite(n))return{elapsedMs:null,estimatedTotalMs:null,remainingMs:null,remainingCount:null};let i=e.run_status==="running",o=Date.parse(e.finished_at||""),c=Date.parse(e.updated_at||""),l=i?Date.now():Number.isFinite(o)?o:Number.isFinite(c)?c:Date.now(),u=Math.max(0,l-n),v=Number(s),h=Number(t);if(!Number.isFinite(v)||v<=0)return{elapsedMs:u,estimatedTotalMs:null,remainingMs:null,remainingCount:null};let b=Math.max(0,v-Math.max(0,Number.isFinite(h)?h:0));if(b<=0)return{elapsedMs:u,estimatedTotalMs:u,remainingMs:0,remainingCount:0};if(!i||a<=0)return{elapsedMs:u,estimatedTotalMs:null,remainingMs:null,remainingCount:b};let p=b/a*1e3;return{elapsedMs:u,estimatedTotalMs:u+p,remainingMs:p,remainingCount:b}}function Tf(e){let t=e.index_runtime||{};if(!t.available)return"";let s=!!t.coverage_only,a=qd(t),n=t.current||{},i=t.summary||{},o=Number(i.indexed??n.indexed??0),c=s?0:Md(e,t,o),l=xf(t),u=s?null:Ed(t,o,i.total,c),v=u?.remainingCount>0?`\u8207\u5269\u9918 ${d(u.remainingCount)} \u7B46`:"",h=c>0?`\u4F9D\u672C\u6B21\u5E73\u5747 ${c.toFixed(1)} \u7B46/\u79D2${v}\u4F30\u7B97\uFF1B\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002\u5BE6\u969B\u901F\u5EA6\u6703\u96A8 embedding \u8207\u6279\u6B21\u5927\u5C0F\u8B8A\u52D5\u3002`:"\u5C1A\u7121\u8DB3\u5920\u7684\u672C\u9801\u89C0\u5BDF\u8CC7\u6599\u53EF\u4F30\u7B97\uFF1B\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002",b=w=>r(Td(u?u[w]:null)),p=`<div class="index-runtime-metrics">
    <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u7D22\u5F15\u7684\u6708\u4EFD\u6578\uFF1B\u76EE\u524D\u8655\u7406\u4E2D\u7684\u6708\u4EFD\u4E0D\u5217\u5165\uFF0C\u7E3D\u6578\u70BA\u7D22\u5F15\u7BC4\u570D\u5167\u7684\u6709\u6548\u6708\u4EFD\u3002">
      <span>\u5DF2\u8655\u7406\u6708\u4EFD</span>
      <strong>${d(l.completed)} / ${d(l.total)}</strong>
    </span>
    <span class="index-runtime-metric" title="\u5DF2\u7D22\u5F15\u7B46\u6578 / \u7D22\u5F15\u7BC4\u570D\u7E3D\u7B46\u6578\u3002">
      <span>\u5DF2\u8655\u7406\u7B46\u6578</span>
      <strong>${d(o)} / ${d(i.total)}</strong>
    </span>
    <span class="index-runtime-metric" title="\u81EA\u672C\u6B21\u9801\u9762\u958B\u59CB\u89C0\u5BDF\u7684\u7D2F\u8A08\u5E73\u5747\uFF1B\u4E2D\u9014\u52A0\u5165\u4EE5\u9996\u6B21\u89C0\u5BDF\u6642\u9593\u8207\u7B46\u6578\u70BA\u57FA\u6E96\u3002\u5F8C\u6BB5\u82E5\u4EE5\u65B0 embedding \u70BA\u4E3B\uFF0C\u901F\u5EA6\u6703\u4E0B\u964D\u3002">
      <span>\u672C\u6B21\u5E73\u5747</span>
      <strong>${c>0?`${c.toFixed(1)} \u7B46/\u79D2`:"\u2014"}</strong>
    </span>
    <span class="index-runtime-metric" title="\u81EA\u672C\u6B21\u7D22\u5F15 run \u958B\u59CB\u6642\u9593 ${r(_e(t.started_at))} \u8D77\u7B97\uFF1B\u4E2D\u9014\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002">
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
  </div>`,m=t.run_status==="running"?n.preparing?"\u6E96\u5099\u4E2D":"\u76EE\u524D\u8655\u7406":"\u6700\u5F8C\u8655\u7406",y=!!n.preparing&&t.scan_order==="issue_month",_=t.copy||{},L=Number(_.total)>0?`\u8907\u88FD ${d(_.copied)} / ${d(_.total)} points`:"\u5EFA\u7ACB\u65B0\u7248\u672C collection",M=y?`<div class="index-current-row">
        <span class="badge badge-info" title="${r(a)}">${g("activity",11)}\u6E96\u5099\u4E2D</span>
        <span class="index-current-copy">${r(L)}\uFF1B\u7248\u672C\u6E96\u5099\u5B8C\u6210\u5F8C\u6703\u5F9E\u6700\u820A\u6708\u4EFD\u958B\u59CB\u7D22\u5F15\uFF0C\u7B2C\u4E00\u6279\u958B\u59CB\u524D\u4E0D\u6A19\u793A\u76EE\u524D\u6708\u4EFD\u3002</span>
      </div>`:n.jid?`<div class="index-current-row">
        <span class="badge badge-info" title="${r(a)}">${g("activity",11)}${m}</span>
        <strong class="mono">${r(Nr(n.month))}</strong>
        <span class="mono">${r(n.archive||"\u2014")}</span>
        ${n.preparing?"":Sf(n,t.run_status==="running")}
        <span class="mono">${r(n.jid||"\u2014")}</span>
        <span class="index-current-copy">${r([n.court,n.title].filter(Boolean).join(" \xB7 ")||"\u2014")}</span>
        <span class="faint">${n.preparing?"\u6E96\u5099\u4E2D":`\u6279\u6B21 ${d(n.batch_size)} \u7B46`}</span>
      </div>`:"";return`<section class="report-card processing-card index-files-card">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${g("table",14)}04 \u91D1\u878D\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 \xB7 \u6708\u4EFD R\uFF0FE</span>
      ${p}
    </div>
    ${t.error?`<div class="processing-update-notice index-runtime-error">${g("alert",13)}<span>${r(t.error)}</span></div>`:""}
    <div class="index-runtime-summary">
      <span>\u7248\u672C <strong class="mono">v${r(t.version_id??"\u2014")}</strong></span>
      <span>Collection <code>${r(t.collection||"\u2014")}</code></span>
      <span>\u6A21\u5F0F <strong>${r(t.build_mode||"\u2014")}</strong></span>
      <span>\u6383\u63CF\u9806\u5E8F <strong>${r(t.scan_order==="issue_month"?"\u6708\u4EFD\uFF08\u820A\u2192\u65B0\uFF09":"ID\uFF08\u820A run\uFF09")}</strong></span>
      ${s?"":`<span>\u91CD\u7528 <strong class="mono">${d(i.reused)}</strong></span>
            <span>\u65B0 embedding <strong class="mono">${d(i.embedded)}</strong></span>`}
    </div>
    ${M}
    ${Lf(t)}
    ${s?'<p class="judgment-months-hint index-coverage-note">\u76EE\u524D\u6C92\u6709\u672C\u6B21\u7D22\u5F15 run\uFF1BR\uFF0FE \u6642\u9593\u8868\u6703\u5728\u7248\u672C\u5EFA\u7F6E\u958B\u59CB\u5F8C\u986F\u793A\u672C\u6B21\u9032\u5EA6\u3002</p>':""}
  </section>`}function Ef(e={}){let{storage:t,loading:s,error:a}=e;if(a)return`<section class="report-card processing-card index-storage-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
        <button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-index-storage">${g("refresh",12)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      <div class="processing-workflow-empty">${r(a)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card index-storage-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
        <span class="badge badge-neutral">${s?"\u8B80\u53D6\u4E2D":"\u5C1A\u7121"}</span>
      </div>
      <div class="processing-workflow-empty">${s?"\u6B63\u5728\u53D6\u5F97 Docker \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u2026":"\u5207\u63DB\u5230\u6B64\u6D41\u7A0B\u5F8C\u6703\u8B80\u53D6 Qdrant \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u3002"}</div>
    </section>`;let n=t.qdrant_storage||{},o=(Array.isArray(t.databases)?t.databases:[]).find(v=>v.id==="qdrant")||{},c=n.volume_bytes??o.volume_bytes??null,l=n.points_count??o.points_count,u=n.segments_count??o.segments_count;return`<section class="report-card processing-card index-storage-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
      <button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-index-storage">${g("refresh",12)}<span>\u91CD\u65B0\u6574\u7406</span></button>
    </div>
    <div class="index-storage-grid">
      <span>Docker \u4E3B\u6A5F</span><strong>${r(n.host||"\u2014")} <span class="faint">(${r(n.docker_context||"default")})</span></strong>
      <span>Container</span><strong class="mono">${r(n.container||"judgment-qdrant")} \xB7 ${r(n.container_state||"unknown")}</strong>
      <span>Image</span><strong class="mono">${r(n.image||"\u2014")}</strong>
      <span>\u5BB9\u5668\u5167\u8DEF\u5F91</span><strong class="mono">${r(n.container_path||"\u2014")}</strong>
      <span>Docker volume</span><strong class="mono">${r(n.volume_name||"\u2014")}</strong>
      <span>Volume \u5BB9\u91CF</span><strong class="mono">${Oe(c)}${n.volume_size?` \xB7 ${r(n.volume_size)}`:""}</strong>
      <span>Volume \u4F86\u6E90\u8DEF\u5F91</span><strong class="mono index-storage-path">${r(n.host_path||"\u2014")}</strong>
      <span>Collection</span><strong class="mono">${r(n.collection||o.collection||"\u2014")}</strong>
      <span>Alias</span><strong class="mono">${r(n.alias||"\u2014")}</strong>
      <span>Points\uFF0FSegments</span><strong class="mono">${d(l)} / ${d(u)}</strong>
    </div>
    <div class="index-runtime-foot">\u8CC7\u6599\u6642\u9593 ${r(_e(t.checked_at))}</div>
  </section>`}function So({badge:e="",lead:t="",rows:s=[],note:a=""}){return`<section class="report-card processing-card parquet-help-card workflow-help-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("info",14)}\u529F\u80FD\u8AAA\u660E</span>
      ${e?`<span class="badge badge-neutral">${r(e)}</span>`:""}
    </div>
    <div class="parquet-help-body">
      <p class="parquet-help-lead">${t}</p>
      <div class="parquet-help-grid">${s.map(([n,i])=>`<span>${r(n)}</span><strong>${i}</strong>`).join("")}</div>
      ${a?`<p class="parquet-help-note">${a}</p>`:""}
    </div>
  </section>`}function jf(){return So({badge:"\u552F\u8B80\u532F\u51FA",lead:"\u5C07 PostgreSQL \u76EE\u524D\u6709\u6548\u7684\u5224\u6C7A\uFF08<code>judgment_documents.is_current = true</code>\uFF09\u532F\u51FA\u6210\u7368\u7ACB\u7684 Parquet \u5FEB\u7167\uFF0C\u4F9B\u96E2\u7DDA\u5206\u6790\u3001\u8CC7\u6599\u4EA4\u63DB\u6216\u4FDD\u5B58\u3002",rows:[["\u4F86\u6E90","PostgreSQL <code>judgment_documents</code>\uFF0C\u53EA\u542B\u76EE\u524D\u6709\u6548\u4E14\u5DF2\u547D\u4E2D\u91D1\u878D\u6CD5\u898F\u6E05\u55AE\u7684\u5224\u6C7A\u3002"],["\u8F38\u51FA",'<span class="mono">JUDGMENT_DATA_DIR/parquet/judgments/YYYYMMDD/HHMMSS-xxxxxxxx/judgments.parquet</span>'],["\u9644\u5E36\u6A94",'<span class="mono">\u540C\u76EE\u9304 manifest.json\uFF08\u7B46\u6578\u3001\u6A94\u6848\u5927\u5C0F\u3001\u6B04\u4F4D\u3001\u7522\u751F\u6642\u9593\uFF09</span>'],["\u5167\u5BB9","\u6848\u865F\u3001\u6CD5\u9662\u3001\u6848\u7531\u3001\u5168\u6587\u3001\u547D\u4E2D\u6CD5\u898F\u3001\u5F15\u7528\u3001\u4F86\u6E90\u58D3\u7E2E\u6A94\u8207\u6642\u9593\u6B04\u4F4D\uFF1B<code>citations</code> \u4EE5 JSON \u5B57\u4E32\u4FDD\u5B58\u3002"],["\u8207\u539F\u59CB Parquet","\u8CC7\u6599\u9801\u8207 <code>source=parquet</code> \u4F7F\u7528 <code>parquet/raw_judgments/.../raw.parquet</code>\uFF1B\u672C\u6D41\u7A0B\u7684 <code>parquet/judgments/...</code> \u662F\u53E6\u4E00\u500B\u6B63\u898F\u5316\u5FEB\u7167\u3002"],["\u4E0D\u6703","\u4E0D\u5BEB\u56DE PostgreSQL\u3001\u4E0D\u66F4\u65B0 Qdrant\u3001\u4E0D\u540C\u6B65 IndexedDB\u3001\u4E0D\u522A\u9664\u820A\u5FEB\u7167\uFF1B\u53EA\u532F\u51FA current \u8CC7\u6599\uFF0C\u4E0D\u542B\u6B77\u53F2\u7248\u672C\u3002"],["\u4E2D\u65B7","\u6BCF\u6B21\u57F7\u884C\u5EFA\u7ACB\u65B0\u7684\u5B8C\u6574\u5FEB\u7167\uFF1B\u4E2D\u65B7\u5F8C\u91CD\u65B0\u57F7\u884C\u4E0D\u6703\u7E8C\u5BEB\u540C\u4E00\u500B Parquet \u6A94\u3002"]],note:"\u9069\u5408 DuckDB\u3001pandas\u3001Spark \u7B49\u96E2\u7DDA\u5206\u6790\uFF0C\u6216\u9700\u8981\u56FA\u5B9A\u6642\u9593\u9EDE\u7684\u53EF\u91CD\u73FE\u8CC7\u6599\u5FEB\u7167\u3002\u65E5\u5E38 RAG \u67E5\u8A62\u8207\u8CC7\u6599\u9801\u700F\u89BD\u4E0D\u9700\u8981\u57F7\u884C\u6B64\u6D41\u7A0B\u3002"})}function Nf(){return So({badge:"PostgreSQL \u56DE\u586B",lead:"\u5C07\u5224\u6C7A\u7684 <code>court</code> \u8F49\u6210\u6A19\u6E96\u6CD5\u9662\u540D\u7A31\u4E26\u5BEB\u5165 <code>court_normalized</code>\uFF1B\u539F\u59CB <code>court</code> \u6703\u4FDD\u7559\u4F9B\u8FFD\u6EAF\u3002",rows:[["\u8655\u7406\u7BC4\u570D","\u9810\u8A2D\u53EA\u8655\u7406 <code>court_normalized</code> \u70BA\u7A7A\u7684\u8CC7\u6599\uFF1B\u5DF2\u6B63\u898F\u5316\u8CC7\u6599\u6703\u8DF3\u904E\uFF0C\u53EF\u7528 <code>--all</code> \u91CD\u65B0\u8A08\u7B97\u5168\u90E8\u3002"],["\u89E3\u6790\u9806\u5E8F","\u539F\u59CB\u6CD5\u9662\u503C\u958B\u982D\u7B26\u5408\u6A19\u6E96\u540D\u7A31 \u2192 \u5224\u6C7A\u5168\u6587\u524D 8,000 \u5B57\u6700\u65E9\u51FA\u73FE\u7684\u6CD5\u9662 \u2192 \u539F\u59CB\u6CD5\u9662\u503C\u4EFB\u610F\u4F4D\u7F6E\u7684\u6A19\u6E96\u540D\u7A31 \u2192 JID \u5B98\u65B9\u6CD5\u9662\u4EE3\u78BC\u3002"],["\u8F38\u51FA","\u5BEB\u5165 <code>judgment_documents.court_normalized</code>\uFF1B\u4E0D\u4FEE\u6539\u539F\u59CB <code>court</code>\u3001\u5168\u6587\u6216\u5176\u4ED6\u5224\u6C7A\u6B04\u4F4D\u3002"],["\u672A\u89E3\u6790","\u7121\u6CD5\u5224\u65B7\u6642\u4FDD\u7559\u7A7A\u503C\uFF0C\u4E0D\u731C\u6E2C\uFF1B\u6458\u8981\u6703\u5217\u51FA\u672A\u89E3\u6790\u7B46\u6578\u8207\u5E38\u898B\u6A23\u672C\u3002"],["\u5F71\u97FF","\u8CC7\u6599\u9801\u7684\u6CD5\u9662\u4E0B\u62C9\u3001\u7CBE\u78BA\u7BE9\u9078\u3001\u6392\u5E8F\u3001\u7D50\u679C\u6B04\u4F4D\u8207\u5224\u6C7A\u539F\u6587\u4F7F\u7528\u6B63\u898F\u5316\u540D\u7A31\uFF1BAPI \u4ECD\u56DE\u50B3 <code>court_raw</code>\u3002"],["\u4E0D\u6703","\u4E0D\u91CD\u65B0\u532F\u5165\u5224\u6C7A\u3001\u4E0D\u6539\u5168\u6587\u3001\u4E0D\u66F4\u65B0 Qdrant\u3001\u4E0D\u540C\u6B65 IndexedDB\u3001\u4E0D\u522A\u9664\u8CC7\u6599\u3002"],["\u91CD\u8DD1","\u9810\u8A2D\u53EF\u91CD\u8907\u57F7\u884C\uFF1B\u898F\u5247\u66F4\u65B0\u5F8C\u53EF\u7528 <code>--all</code> \u91CD\u7B97\uFF0C\u6216\u5148\u7528 <code>--dry-run</code> \u7D71\u8A08\u3002"]],note:"\u9069\u5408\u5728\u5224\u6C7A\u532F\u5165\u5F8C\u3001\u6CD5\u9662\u540D\u7A31\u898F\u5247\u66F4\u65B0\u5F8C\uFF0C\u6216\u8CC7\u6599\u9801\u6CD5\u9662\u9078\u9805\u51FA\u73FE\u7F3A\u6F0F\u6642\u57F7\u884C\u3002\u7D50\u679C\u4E5F\u6703\u5BEB\u5165\u6548\u80FD\u7D00\u9304\u3002"})}function Cf(){return So({badge:"\u689D\u6587\u6B77\u53F2\u5EFA\u6A94",lead:"\u70BA\u65E2\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u5EFA\u7ACB <code>law_article_versions</code> \u6B77\u53F2\u689D\u6587\u5FEB\u7167\u8207 <code>law_article_change_events</code> \u8B8A\u66F4\u7D00\u9304\uFF0C\u8B93\u8CC7\u6599\u9801\u80FD\u5207\u63DB\u6B77\u53F2\u7248\u672C\u4E26\u67E5\u770B\u689D\u6587\u5DEE\u7570\u3002",rows:[["\u4F86\u6E90","PostgreSQL \u6CD5\u898F\u7248\u672C\uFF0C\u4EE5\u53CA <code>LAW_DATA_DIR/raw_parquet</code> \u5167\u5C0D\u61C9\u7684\u539F\u59CB\u6CD5\u898F Parquet \u5FEB\u7167\u3002"],["\u5339\u914D\u65B9\u5F0F","\u4EE5 raw Parquet manifest \u7684 <code>zip_sha256</code>\uFF0F<code>raw_json_sha256</code> \u5C0D\u61C9\u6CD5\u898F\u7248\u672C\uFF0C\u4E0D\u731C\u6E2C\u5167\u5BB9\u3002"],["\u7522\u751F\u5167\u5BB9","<code>article_key</code>\uFF08\u689D\u6587\u985E\u578B\uFF0B\u689D\u865F\uFF09\u3001<code>content_hash</code>\u3001\u689D\u6587\u5168\u6587\u8207\u751F\u6548\u65E5\uFF1B\u8207\u524D\u4E00\u7248\u672C\u6BD4\u8F03\u5F8C\u8A18\u9304 <code>added</code>\uFF0F<code>modified</code>\uFF0F<code>removed</code>\u3002"],["\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB","\u5206\u9801\u4E0A\u65B9\u7684\u552F\u8B80\u6AA2\u67E5\u6703\u8B80\u53D6 <code>law_article_versions</code> \u8207\u539F\u59CB Parquet\uFF0C\u5224\u65B7\u7248\u672C\u662F\u5426\u9700\u8981\u5EFA\u7ACB\u6B77\u53F2\uFF1B\u6AA2\u67E5\u672C\u8EAB\u4E0D\u6703\u4FEE\u6539\u8CC7\u6599\u5EAB\u3002"],["\u53EF\u5EFA\u7ACB","\u627E\u5230\u5C0D\u61C9\u539F\u59CB Parquet \u7684\u7248\u672C\uFF0C\u53EF\u76F4\u63A5\u57F7\u884C\u6B64\u6D41\u7A0B\u5EFA\u7ACB\u689D\u6587\u6B77\u53F2\u3002"],["\u7F3A\u539F\u59CB\u6A94","\u627E\u4E0D\u5230\u539F\u59CB Parquet \u7684\u7248\u672C\u6703\u6A19\u793A\u7121\u6CD5\u5EFA\u7ACB\uFF0C\u9700\u5148\u88DC\u4E0B\u8F09\u6216\u5099\u4EFD\uFF1B\u6B64\u6D41\u7A0B\u6703\u8DF3\u904E\u4E26\u5217\u5728 <code>missing_versions</code>\u3002"],["\u6AA2\u67E5\u7D50\u679C","\u5E74\u4EFD\xD7\u6708\u4EFD\u8868\u986F\u793A\u5DF2\u5EFA\u7ACB\uFF0F\u672A\u5EFA\u7ACB\uFF0F\u90E8\u5206\u5EFA\u7ACB\uFF1B\u4E0B\u65B9\u5217\u51FA\u9700\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u3001\u6CD5\u898F\uFF0F\u547D\u4EE4\u3001\u7248\u672C\u65E5\u671F\u8207\u53EF\u5EFA\u7ACB\u72C0\u614B\u3002\u76EE\u524D\u72C0\u614B\u4EE5\u4E0A\u65B9\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u5361\u7247\u5373\u6642\u986F\u793A\u3002"],["\u8DF3\u904E\u689D\u4EF6","\u5DF2\u6709\u689D\u6587\u5FEB\u7167\u7684\u7248\u672C\u6703\u8DF3\u904E\uFF1B\u627E\u4E0D\u5230\u53EF\u8B80\u539F\u59CB Parquet \u7684\u7248\u672C\u6703\u5217\u5165 <code>missing_versions</code>\uFF0C\u4E0D\u5EFA\u7ACB\u865B\u69CB\u689D\u6587\u3002"],["\u4E0D\u6703","\u4E0D\u4E0B\u8F09\u6CD5\u898F\uFF0F\u547D\u4EE4\u3001\u4E0D\u89E3\u6790\u65B0 ZIP\u3001\u4E0D\u4FEE\u6539 <code>law_documents</code> \u6216\u76EE\u524D\u7248\u672C\u3001\u4E0D\u66F4\u65B0 Qdrant\uFF0FIndexedDB\u3002"],["\u8F38\u51FA\u6458\u8981","\u7248\u672C\u6578\u3001\u8DF3\u904E\u7248\u672C\u6578\u3001\u7F3A\u5C11\u5FEB\u7167\u7248\u672C\u3001\u5BEB\u5165\u689D\u6587\u6578\u8207\u689D\u6587\u8B8A\u66F4\u4E8B\u4EF6\u6578\u3002"],["\u91CD\u8DD1","\u53EF\u91CD\u8907\u57F7\u884C\uFF1B\u5DF2\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u4E0D\u6703\u91CD\u8907\u63D2\u5165\u3002"]],note:"\u9069\u5408\u5F9E\u820A\u7248 schema \u5347\u7D1A\u3001\u65E2\u6709\u6CD5\u898F\u7248\u672C\u7F3A\u5C11\u6B77\u53F2\u689D\u6587\uFF0C\u6216\u8CC7\u6599\u9801\u6B77\u53F2\u689D\u6587\u7248\u672C\u8207\u8B8A\u66F4\u7D00\u9304\u4E0D\u5B8C\u6574\u6642\u57F7\u884C\u3002\u57F7\u884C\u524D\u53EF\u5148\u7528\u4E0A\u65B9\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u78BA\u8A8D\u54EA\u4E9B\u7248\u672C\u53EF\u5EFA\u7ACB\u3001\u54EA\u4E9B\u7F3A\u539F\u59CB\u6A94\u3002"})}function Rf(e={}){let t=e.courtCheck,s=!!e.courtCheckLoading,a=e.courtCheckError,n=`<button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-court-check"${s?" disabled":""}>${g("refresh",12)}<span>${s?"\u6AA2\u67E5\u4E2D\u2026":"\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31"}</span></button>`;if(a)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${r(a)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${s?'<span class="spinner" aria-hidden="true"></span> \u6B63\u5728\u6AA2\u67E5\u5404\u6708\u4EFD\u6CD5\u9662\u540D\u7A31\u2026':"\u9032\u5165\u6B64\u5206\u9801\u5F8C\u6703\u81EA\u52D5\u6AA2\u67E5\uFF1B\u4E5F\u53EF\u6309\u300C\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31\u300D\u91CD\u65B0\u8B80\u53D6\u3002"}</div>
    </section>`;let i=Array.isArray(t.months)?t.months:[],o=t.summary||{},c=t.totals||{};if(!i.length)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u53EF\u6AA2\u67E5\u7684\u5224\u6C7A\u8CC7\u6599\u3002</div>
    </section>`;let l={green:"\u5DF2\u6AA2\u67E5",red:"\u9700\u6B63\u898F\u5316\uFF08\u5B8C\u5168\u672A\u6AA2\u67E5\uFF09",gray:"\u9700\u6B63\u898F\u5316"},u=new Map(i.map(b=>[String(b.month),b])),h=[...new Set(i.map(b=>b.year))].sort((b,p)=>p-b).map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,L=`${b}${String(_).padStart(2,"0")}`,M=u.get(L);if(!M)return`<td class="judgment-month is-empty"><span>${_}</span></td>`;let w=l[M.status]?M.status:"red",D=[`${b}-${String(_).padStart(2,"0")}`,l[w],`\u7E3D ${d(M.total)} \u7B46`,`\u5DF2\u6AA2\u67E5 ${d(M.checked)} \u7B46`,`\u672A\u6AA2\u67E5 ${d(M.unchecked)} \u7B46`,M.invalid?`\u7121\u6548\u503C ${d(M.invalid)} \u7B46`:"",`\u6709\u6548 ${Ct(M.percent)}`].filter(Boolean).join(" \xB7 ");return`<td class="judgment-month court-check-month is-${w==="gray"?"red":w}" title="${r(D)}"><span>${_}</span></td>`}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join("");return`<section class="report-card processing-card court-check-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
      ${n}
    </div>
    <div class="judgment-months">
      <div class="judgment-months-meta">
        <span class="badge badge-ok">\u5DF2\u6AA2\u67E5 ${d(o.green||0)}</span>
        <span class="badge badge-danger">\u9700\u6B63\u898F\u5316 ${d((o.red||0)+(o.gray||0))}</span>
        <span class="muted">\u5171 ${d(i.length)} \u500B\u6708</span>
      </div>
      <div class="index-runtime-summary">
        <span>\u5224\u6C7A\u7E3D\u6578 <strong class="mono">${d(c.total)}</strong></span>
        <span>\u5DF2\u6AA2\u67E5 <strong class="mono">${d(c.checked)}</strong></span>
        <span>\u672A\u6AA2\u67E5 <strong class="mono">${d(c.unchecked)}</strong></span>
        <span>\u7121\u6548\u503C <strong class="mono">${d(c.invalid)}</strong></span>
        <span>\u6709\u6548 <strong class="mono">${d(c.valid)}</strong></span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table court-check-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(b,p)=>`<th scope="col">${p+1}</th>`).join("")}</tr></thead>
          <tbody>${h}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u7DA0\u8272\uFF1A\u5168\u90E8\u5DF2\u6B63\u898F\u5316\uFF1B\u7D05\u8272\uFF1A\u9700\u6B63\u898F\u5316\uFF08\u542B\u5B8C\u5168\u672A\u6AA2\u67E5\u3001\u90E8\u5206\u672A\u6B63\u898F\u5316\u6216\u7121\u6548\u503C\uFF09\uFF1B\u7A7A\u767D\uFF1A\u6C92\u6709\u8A72\u6708\u4EFD\u8CC7\u6599\u3002summary \u7684\u7D05\u8272\u6578\u5B57\u70BA\u9700\u6B63\u898F\u5316\u6708\u4EFD\u6578\uFF1B\u4E0B\u65B9\u660E\u7D30\u4ECD\u4FDD\u7559\u672A\u6AA2\u67E5\u8207\u7121\u6548\u503C\u7B46\u6578\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u8A73\u7D30\u7B46\u6578\u8207\u6709\u6548\u6BD4\u4F8B\u3002</p>
      <div class="index-runtime-foot">\u6AA2\u67E5\u6642\u9593 ${r(_e(t.checked_at))} \xB7 \u6A19\u6E96\u6CD5\u9662\u540D\u7A31 ${d(t.canonical_count)} \u500B</div>
    </div>
  </section>`}function If(e={}){let t=e.lawVersionCheck,s=!!e.lawVersionCheckLoading,a=e.lawVersionCheckError,n=`<button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-law-version-check"${s?" disabled":""}>${g("refresh",12)}<span>${s?"\u6AA2\u67E5\u4E2D\u2026":"\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB"}</span></button>`;if(a)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${r(a)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${s?'<span class="spinner" aria-hidden="true"></span> \u6B63\u5728\u6AA2\u67E5\u7248\u672C\u8207\u6B77\u53F2\u689D\u6587\u2026':"\u9032\u5165\u6B64\u5206\u9801\u5F8C\u6703\u81EA\u52D5\u6AA2\u67E5\uFF1B\u4E5F\u53EF\u6309\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u91CD\u65B0\u8B80\u53D6\u3002"}</div>
    </section>`;let i=Array.isArray(t.months)?t.months:[],o=t.summary||{},c=t.totals||{};if(!i.length)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">\u8CC7\u6599\u5EAB\u76EE\u524D\u6C92\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u8CC7\u6599\u3002</div>
    </section>`;let l={green:"\u5DF2\u5EFA\u7ACB",red:"\u672A\u5EFA\u7ACB",gray:"\u90E8\u5206\u5EFA\u7ACB"},u=new Map(i.map(ee=>[String(ee.month),ee])),h=[...new Set(i.map(ee=>ee.year))].sort((ee,P)=>P-ee).map(ee=>{let P=Array.from({length:12},(S,C)=>{let J=C+1,O=`${ee}${String(J).padStart(2,"0")}`,z=u.get(O);if(!z)return`<td class="judgment-month is-empty"><span>${J}</span></td>`;let oe=l[z.status]?z.status:"red",le=[`${ee}-${String(J).padStart(2,"0")}`,l[oe],`\u7248\u672C ${d(z.version_count)}\uFF08\u6CD5\u898F ${d(z.law_versions)}\uFF0F\u547D\u4EE4 ${d(z.order_versions)}\uFF09`,`\u5DF2\u5EFA\u7ACB ${d(z.backfilled_count)}`,`\u672A\u5EFA\u7ACB ${d(z.missing_count)}`,`\u9700\u5EFA\u7ACB ${d(z.needs_backfill_count)}\uFF08\u53EF\u5EFA\u7ACB ${d(z.backfillable_count)}\uFF0F\u7F3A\u539F\u59CB\u6A94 ${d(z.blocked_count)}\uFF09`,`\u689D\u6587\u5217 ${d(z.article_rows)} / \u9810\u671F ${d(z.article_count)}`,z.current?"\u76EE\u524D\u7248\u672C":"",z.versions?.length?`\u7248\u672C ${z.versions.map(B=>`#${B.version_id}`).join("\u3001")}`:""].filter(Boolean).join(" \xB7 ");return`<td class="judgment-month law-version-month is-${oe}${z.current?" is-current":""}" title="${r(le)}"><span>${J}</span></td>`}).join("");return`<tr><th scope="row">${r(ee)}</th>${P}</tr>`}).join(""),b={law:"\u6CD5\u898F",order:"\u547D\u4EE4"},p=i.flatMap(ee=>(ee.versions||[]).filter(P=>P.needs_backfill).map(P=>({...P,month:ee.month}))).sort((ee,P)=>P.version_id-ee.version_id),m=p.slice(0,20),y=m.map(ee=>{let P=ee.backfillable?"badge-info":ee.blocked?"badge-danger":"badge-neutral",S=ee.backfillable?"\u53EF\u5EFA\u7ACB":ee.blocked?"\u7F3A\u539F\u59CB\u6A94":"\u5F85\u6AA2\u67E5";return`<div class="law-backfill-needed-row">
        <strong class="mono">#${ee.version_id}</strong>
        <span class="badge ${P}">${S}</span>
        <span>${r(b[ee.source_type]||ee.source_type||"\u2014")}</span>
        <span class="mono">${r(ee.update_date||ee.month||"\u2014")}</span>
        <span class="law-backfill-needed-reason">${r(ee.reason||"\u2014")}</span>
      </div>`}).join(""),_=p.length?`<div class="law-backfill-needed">
        <div class="law-backfill-needed-head">\u9700\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C <span class="badge badge-warn">${d(p.length)}</span></div>
        <div class="law-backfill-needed-list">${y}</div>
        ${p.length>m.length?`<div class="law-backfill-needed-more">\u53E6\u6709 ${d(p.length-m.length)} \u500B\u7248\u672C\u672A\u5217\u51FA</div>`:""}
      </div>`:'<div class="law-backfill-needed is-clear">\u76EE\u524D\u6C92\u6709\u9700\u8981\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u3002</div>',L=Number(c.needs_backfill_versions)||0,M=Number(c.backfillable_versions)||0,w=Number(c.blocked_versions)||0,D=Number(c.backfilled_versions)||0,Q=Number(c.versions)||0,N=L<=0?"ok":w>0?"danger":"warn",ne=L<=0?"\u4E0D\u9700\u8981\u5EFA\u7ACB":"\u9700\u8981\u5EFA\u7ACB",ce=L>0?`\u9700\u8981\u5EFA\u7ACB ${d(L)} \u500B\u7248\u672C\u7684\u689D\u6587\u6B77\u53F2\uFF1A\u53EF\u5EFA\u7ACB ${d(M)}\u3001\u7F3A\u539F\u59CB\u6A94 ${d(w)}\u3002\u5DF2\u6709\u6B77\u53F2\u689D\u6587 ${d(D)} \u500B\u7248\u672C${w>0?"\uFF1B\u7F3A\u539F\u59CB\u6A94\u9700\u5148\u88DC\u4E0B\u8F09\u6216\u5099\u4EFD":""}\u3002`:`\u76EE\u524D ${d(Q)} \u500B\u7248\u672C\u90FD\u5DF2\u6709\u6B77\u53F2\u689D\u6587\uFF0C\u4E0D\u9700\u8981\u5EFA\u7ACB\u3002`;return`<section class="report-card processing-card law-version-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
      ${n}
    </div>
    <div class="law-version-check-status is-${N}" role="status" aria-live="polite">
      <span class="badge badge-${N}">${ne}</span>
      <span>${r(ce)}</span>
    </div>
    <div class="judgment-months">
      <div class="judgment-months-meta">
        <span class="badge badge-ok">\u5DF2\u5EFA\u7ACB ${d(o.green||0)}</span>
        <span class="badge badge-danger">\u672A\u5EFA\u7ACB ${d(o.red||0)}</span>
        <span class="badge badge-neutral">\u90E8\u5206\u5EFA\u7ACB ${d(o.gray||0)}</span>
        <span class="muted">\u5171 ${d(i.length)} \u500B\u6708</span>
      </div>
      <div class="index-runtime-summary">
        <span>\u7248\u672C\u6578 <strong class="mono">${d(c.versions)}</strong></span>
        <span>\u5DF2\u5EFA\u7ACB\u7248\u672C <strong class="mono">${d(c.backfilled_versions)}</strong></span>
        <span>\u672A\u5EFA\u7ACB\u7248\u672C <strong class="mono">${d(c.missing_versions)}</strong></span>
        <span>\u9700\u5EFA\u7ACB\u7248\u672C <strong class="mono">${d(c.needs_backfill_versions)}</strong></span>
        <span>\u53EF\u5EFA\u7ACB <strong class="mono">${d(c.backfillable_versions)}</strong></span>
        <span>\u7F3A\u539F\u59CB\u6A94 <strong class="mono">${d(c.blocked_versions)}</strong></span>
        <span>\u689D\u6587\u5217 <strong class="mono">${d(c.article_rows)}</strong></span>
        <span>\u9810\u671F\u689D\u6587 <strong class="mono">${d(c.article_count)}</strong></span>
        <span>\u6CD5\u898F\u7B46\u6578 <strong class="mono">${d(c.law_count)}</strong></span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table law-version-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(ee,P)=>`<th scope="col">${P+1}</th>`).join("")}</tr></thead>
          <tbody>${h}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u7DA0\u8272\uFF1A\u8A72\u6708\u4EFD\u6240\u6709\u7248\u672C\u90FD\u6709\u6B77\u53F2\u689D\u6587\uFF1B\u7D05\u8272\uFF1A\u5B8C\u5168\u672A\u5EFA\u7ACB\uFF1B\u7070\u8272\uFF1A\u90E8\u5206\u7248\u672C\u5DF2\u5EFA\u7ACB\uFF1B\u5916\u6846\uFF1A\u76EE\u524D\u7248\u672C\uFF1B\u7A7A\u767D\uFF1A\u6C92\u6709\u8A72\u6708\u4EFD\u7248\u672C\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u7248\u672C\u6578\u3001\u6CD5\u898F\uFF0F\u547D\u4EE4\u6578\u8207\u689D\u6587\u5217\u3002</p>
      ${_}
      <div class="index-runtime-foot">\u6AA2\u67E5\u6642\u9593 ${r(_e(t.checked_at))}</div>
    </div>
  </section>`}function Pf(){return`<div class="processing-ollama-loading">
    <span class="spinner" aria-hidden="true"></span>
    <span>\u6B63\u5728\u6AA2\u67E5 llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u2026</span>
  </div>`}function Of(e,t,s){let a=Array.isArray(e?.hosts)?e.hosts:[];if(s&&!a.length)return`${Fe({tone:"danger",title:"llama-server \u4E3B\u6A5F\u8B80\u53D6\u5931\u6557",text:r(s.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
    <div class="processing-ollama-empty">
      <button class="btn btn-secondary btn-sm" type="button" data-processing-action="refresh-ollama">
        ${g("refresh",13)}<span>\u91CD\u65B0\u6AA2\u67E5</span>
      </button>
    </div>`;if(!a.length)return t?Pf():'<div class="processing-ollama-empty">\u5C1A\u672A\u8A2D\u5B9A llama-server \u4E3B\u6A5F\uFF1B\u8ACB\u5230\u300C\u7CFB\u7D71\u72C0\u614B \u2192 Model Provider\u300D\u65B0\u589E\u4E26\u9023\u63A5\u6A21\u578B\u3002</div>';let n=a.map((o,c)=>{let l=o.status==="operational",u=Array.isArray(o.models)?o.models:[],v=u.length?u.map(b=>`<span class="processing-ollama-model ${l?"is-online":"is-offline"}">${r(b.name||"")}</span>`).join(""):'<span class="processing-ollama-model is-offline">\u6C92\u6709\u53EF\u7528\u6A21\u578B</span>',h=[o.embedding_model?`<span class="processing-ollama-role ${l?"is-online":"is-offline"}">\u5D4C\u5165 \xB7 ${r(o.embedding_model)}</span>`:'<span class="processing-ollama-role is-offline">\u672A\u8A2D\u5B9A\u5D4C\u5165\u6A21\u578B</span>',o.chat_model?`<span class="processing-ollama-role is-offline">\u804A\u5929 \xB7 ${r(o.chat_model)}</span>`:""].filter(Boolean).join("");return`<article class="processing-ollama-host ${l?"is-online":"is-offline"}" data-ollama-host data-host-id="${Number(o.id)}">
        <span class="processing-ollama-handle" aria-hidden="true">${g("grid",14)}</span>
        <span class="processing-ollama-rank">${c+1}</span>
        <div class="processing-ollama-main">
          <div class="processing-ollama-title">
            <strong>${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}</strong>
            <span class="processing-ollama-status">${l?"\u53EF\u7528":"\u7121\u6CD5\u9023\u7DDA"}</span>
          </div>
          <span class="processing-ollama-url mono">${r(o.base_url||"\u2014")}</span>
          <div class="processing-ollama-models">${v}</div>
          <div class="processing-ollama-meta">${h}${o.detail?`<span class="processing-ollama-detail">${r(o.detail)}</span>`:""}</div>
        </div>
        <div class="processing-ollama-order">
          <button class="btn btn-ghost btn-sm" type="button"
            data-processing-action="move-ollama-host" data-direction="up"
            data-host-id="${Number(o.id)}"
            title="\u4E0A\u79FB\u512A\u5148\u9806\u5E8F" aria-label="\u4E0A\u79FB ${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}" ${c===0?"disabled":""}>\u2191</button>
          <button class="btn btn-ghost btn-sm" type="button"
            data-processing-action="move-ollama-host" data-direction="down"
            data-host-id="${Number(o.id)}"
            title="\u4E0B\u79FB\u512A\u5148\u9806\u5E8F" aria-label="\u4E0B\u79FB ${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}" ${c===a.length-1?"disabled":""}>\u2193</button>
        </div>
      </article>`}).join(""),i=a.find(o=>Number(o.id)===Number(e?.active_host_id))?.name||a[0]?.name||a[0]?.base_url||"\u2014";return`<div class="processing-ollama-summary">
      <span>\u5171 ${d(a.length)} \u53F0\u4E3B\u6A5F</span>
      <span>\u7B2C\u4E00\u512A\u5148\uFF1A<strong>${r(i)}</strong></span>
      <span class="muted">${t?"\u91CD\u65B0\u6AA2\u67E5\u4E2D\u2026":"\u6BCF 30 \u79D2\u81EA\u52D5\u6AA2\u67E5"}</span>
    </div>
    <div class="processing-ollama-list" data-ollama-list>${n}</div>
    <p class="processing-ollama-hint">\u62D6\u79FB\u6216\u4F7F\u7528\u7BAD\u982D\u8ABF\u6574 embedding \u512A\u5148\u9806\u5E8F\uFF1B\u76EE\u524D\u4E3B\u6A5F\u7121\u6CD5\u4F7F\u7528\u6642\uFF0C\u6703\u4F9D\u5E8F\u81EA\u52D5\u6539\u7528\u4E0B\u4E00\u53F0\uFF08\u5404\u53F0\u9700\u5177\u5099\u76F8\u540C\u7684 embedding \u6A21\u578B\uFF09\uFF0C\u76F4\u5230\u6709\u4E3B\u6A5F\u56DE\u50B3\u5411\u91CF\u3002</p>`}function jd(e,t={}){let s=e.active_run||null,a=s||e.last_run||null,n=fs===e.id,i=!!s||n,o=Er[e.id]!==void 0,c=Bg.has(e.id),l=jr(e.id),u=!c||!!e.update_available&&!l,h=!!e.can_run&&!i&&u,b=i?"\u6B64\u6D41\u7A0B\u6B63\u5728\u57F7\u884C\u4E2D\u3002":e.can_run?u?"":o?e.update_status?.status==="error"?"\u7248\u672C\u6AA2\u67E5\u5931\u6557\uFF0C\u8ACB\u5148\u6309\u300C\u6AA2\u67E5\u66F4\u65B0\u300D\u3002":e.update_status?.status==="up_to_date"?"\u76EE\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C\uFF0C\u6C92\u6709\u53EF\u66F4\u65B0\u5167\u5BB9\u3002":"\u8ACB\u5148\u6309\u300C\u6AA2\u67E5\u66F4\u65B0\u300D\uFF0C\u78BA\u8A8D\u662F\u5426\u6709\u65B0\u7248\u3002":"\u76EE\u524D\u672A\u5075\u6E2C\u5230\u53EF\u91CD\u5EFA\u7684\u7D22\u5F15\u5167\u5BB9\u3002":e.start_blocked_reason||"\u76EE\u524D\u6709\u5176\u4ED6\u8655\u7406\u7A0B\u5E8F\u57F7\u884C\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",p=h?e.id==="legal_index_versions"?"\u7ACB\u5373\u91CD\u5EFA\u6CD5\u898F\uFF0F\u547D\u4EE4\u7D22\u5F15\uFF1B\u5B8C\u6210\u9A57\u8B49\u5F8C\u5207\u63DB alias":e.id==="index_versions"?"\u7ACB\u5373\u5EFA\u7ACB\u6216\u63A5\u7E8C\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\uFF1B\u5B8C\u6210\u9A57\u8B49\u5F8C\u5207\u63DB alias":"\u7ACB\u5373\u66F4\u65B0\uFF1B\u6703\u5148\u6AA2\u67E5\u7248\u672C\u4E26\u8A08\u7B97\u7E3D\u5927\u5C0F\u8207\u9810\u4F30\u6642\u9593":b,m=Array.isArray(e.command)?e.command.join(" "):"",y=l?0:Number(e.update_count)||e.update_available&&Number(e.pending_count)||0,_=e.update_origin||"\u66F4\u65B0\u5075\u6E2C",L=e.update_mechanism||"\u65E2\u6709\u66F4\u65B0\u6AA2\u67E5\u7D00\u9304",M=e.update_message||e.update_status&&e.update_status.message||"\u627E\u5230\u53EF\u66F4\u65B0\u5167\u5BB9\u3002",w=e.update_status&&e.update_status.checked_at?_e(e.update_status.checked_at):"",D=e.progress||{},Q=Array.isArray(D.stages)?D.stages:[],N=String(D.active_stage||""),ne=Q.find(J=>String(J.key||"")===N),ce=(e.index_runtime&&e.index_runtime.current?e.index_runtime.current.month:"")||"",ee=ce?Nr(ce):ne&&(ne.label||ne.key)||"",P=n&&!s?"\u555F\u52D5\u4E2D":"\u57F7\u884C\u4E2D",S=`<details class="processing-workflow-details">
      <summary>
        <span class="processing-workflow-details-title">${g(rf[e.id]||"terminal",14)}\u57F7\u884C\u8CC7\u8A0A</span>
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
                ${g("refresh",14)}<span>\u6AA2\u67E5\u66F4\u65B0</span>
              </button>`:""}
        <button class="btn btn-primary btn-sm" type="button"
          data-processing-action="run-workflow"
          data-workflow-id="${r(e.id)}"
          ${h?"":"disabled"}
          title="${r(p)}">
          ${i?'<span class="spinner" aria-hidden="true"></span>':g("play",14)}<span>${i?P:"\u66F4\u65B0"}</span>
        </button>
        ${i?`<button class="btn btn-secondary btn-sm processing-stop" type="button"
                data-processing-action="stop">${g("x",14)}<span>\u4E2D\u6B62\u57F7\u884C</span></button>`:""}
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
              <span class="badge badge-info">${g("activity",11)}${P}</span>
              ${s&&s.id?`<span class="mono">${r(s.id)}</span>`:""}
              ${s&&s.started_at?`<span>\u958B\u59CB ${r(_e(s.started_at))}</span>`:""}
              ${ee?`<span>\u76EE\u524D\u8655\u7406 <strong class="mono">${r(ee)}</strong></span>`:""}
            </div>`:""}

        ${go.has(e.id)?'<div class="processing-embedding-strip-slot" data-processing-embedding-strip data-preserve-children></div>':""}
        ${e.update_available&&u?`<div class="processing-inline-update" role="status" data-processing-update-notice>
                ${g("refresh",13)}
                <span class="processing-inline-update-copy">
                  <strong>${r(_)}\u5075\u6E2C\u5230\u53EF\u66F4\u65B0\u5167\u5BB9</strong>
                  <small>\u5075\u6E2C\u6A5F\u5236\uFF1A${r(L)}${w?` \xB7 \u6AA2\u67E5\u6642\u9593 ${r(w)}`:""}</small>
                  <span data-processing-update-message>${r(M)}</span>
                </span>
                ${y>0?`<span class="badge badge-warn badge-mono" data-processing-update-count>${g("refresh",10)}${d(y)}</span>`:'<span class="badge badge-warn">\u53EF\u66F4\u65B0</span>'}
              </div>`:""}
        ${S}
      </div>
    </div>`}
    ${["legal_index_versions","law_download","order_download"].includes(e.id)?Kg(e.index_timelines,{titleSuffix:e.id==="legal_index_versions"?"\u7D22\u5F15\u7248\u672C\u6642\u9593\u8868":"\u4E0B\u8F09\u6642\u9593\u8868"}):""}
    ${e.id==="normalize_courts"?Rf(t):""}
    ${e.id==="backfill_law_articles"?If(t):""}
    ${kf(e)}
    ${e.id==="judgment_parquet"?jf():""}
    ${e.id==="normalize_courts"?Nf():""}
    ${e.id==="backfill_law_articles"?Cf():""}
    ${e.id==="judgment_import"?Mf(e):""}
    ${e.id==="index_versions"?Tf(e):""}
    ${e.id==="index_versions"?Ef(t):""}
    ${e.id==="judgment_download"?`<section class="report-card processing-card">
            <div class="side-card-head">
              <span class="side-card-title">${g("calendar",14)}\u6708\u4EFD\u4E0B\u8F09\u72C0\u614B</span>
              <button class="btn btn-ghost btn-sm" type="button" title="\u91CD\u65B0\u6383\u63CF raw_rar \u76EE\u9304\u8207\u6708\u4EFD\u72C0\u614B" data-processing-action="refresh-judgment-months">${g("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
            </div>
            <div data-judgment-months-slot data-preserve-children>${ko()}</div>
          </section>`:""}
    <section class="report-card processing-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("history",14)}\u6700\u8FD1\u57F7\u884C</span>
        ${cs(a?.status||"idle")}
      </div>
      ${lf(a)}
    </section>
    <section class="report-card processing-card">
      <div class="side-card-head">
        <span class="side-card-title">${g("history",14)}\u57F7\u884C\u7D00\u9304</span>
        <span class="badge badge-neutral">\u6700\u8FD1 ${d((e.recent_runs||[]).length)} \u7B46</span>
      </div>
      ${vf(e.recent_runs)}
    </section>
    ${["law_download","order_download","judgment_download"].includes(e.id)?`<section class="report-card processing-card">
            <div class="side-card-head">
              <span class="side-card-title">${g("search",14)}\u7248\u672C\u6AA2\u67E5\u7D00\u9304</span>
              <span class="badge badge-neutral">\u6700\u8FD1 ${d((e.update_history||[]).length)} \u7B46</span>
            </div>
            ${hf(e)}
          </section>`:""}
  </div>`}function Mr(e,t,s={},a=new Set){if(t==="overview")return gd(e,a);let i=(Array.isArray(e.workflows)?e.workflows:[]).find(o=>o.id===t);return i?jd(i,s):gd(e,a)}async function Df(e){let t=ms(),s=`judgment.processing.slim.${t?"visitor":"admin"}`,a=()=>{try{let $=JSON.parse(window.localStorage.getItem(s)||"null");return!$?.snapshot||!$.snapshot.slim||Date.now()-Number($.saved_at||0)>600*1e3?null:$.snapshot}catch{return null}},n=$=>{if($?.slim)try{window.localStorage.setItem(s,JSON.stringify({snapshot:$,saved_at:Date.now()}))}catch{}};e.innerHTML=`<section class="page processing-page">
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
          ${g("x",14)}<span>\u505C\u6B62\u66F4\u65B0</span>
        </button>
      </div>
    </div>
    <section class="status-panel processing-panel" id="processing-root">
      <div class="processing-loading" role="status">
        <span class="spinner" aria-hidden="true"></span>
        <span>\u6B63\u5728\u8B80\u53D6\u8655\u7406\u72C0\u614B\u2026</span>
      </div>
    </section>
  </section>`;let i=e.querySelector(".processing-page"),o=e.querySelector("#processing-root"),c=e.querySelector("#processing-stop"),l=!1,u=document.createElement("div");u.className="processing-stage-tooltip",u.hidden=!0,i.appendChild(u);let v=0;gs=new Map;let h=!1,b=!1,p=!1,m=null,y="",_=Zt("processing",id,"overview"),L=null,M=!1,w=null,D=null,Q=null,N=!1,ne=null,ce=0,ee=null,P=!1,S=null,C=0,J=null,O=!1,z=null,oe=0,le=null,B=!1,be=null,ue=0,Ee=!1,Ie=null,Ne=!1,Ue=!1,ke="",k=new Set,A=null,E=null,K=null,pe=-1,re="",R=0,F=0,G=null,se=[],Y=()=>({storage:Q,loading:N,error:ne,courtCheck:ee,courtCheckLoading:P,courtCheckError:S,lawVersionCheck:J,lawVersionCheckLoading:O,lawVersionCheckError:z}),W=()=>{if(_!=="judgment_download")return;let $=o.querySelector(".processing-workflow-panel");if(!$)return;$.querySelectorAll(".judgment-month.is-active").forEach(Ke=>{Ke.classList.remove("is-active"),Ke.removeAttribute("aria-current")});let T=$.querySelector("[data-judgment-progress]");if(!T)return;let X=L?.progress,Ae=!!(m?.workflows||[]).find(Ke=>Ke.id==="judgment_download")?.active_run;if((!X||X.active===!1)&&!Ae){T.hidden=!0,T.classList.remove("is-indeterminate");let Ke=T.querySelector("[data-judgment-run]");Ke&&(Ke.hidden=!0);return}if(T.hidden=!1,!X||X.active===!1){let Ke=T.querySelector("[data-judgment-progress-phase]");Ke&&(Ke.textContent="\u6E96\u5099\u4E2D");let Tt=T.querySelector("[data-judgment-progress-month]");Tt&&(Tt.textContent="\u2014");let ot=T.querySelector("[data-judgment-progress-filename]");ot&&(ot.textContent="\u7B49\u5F85\u4E0B\u8F09\u7A0B\u5E8F\u56DE\u5831\u9032\u5EA6\u2026",ot.title=""),T.classList.add("is-indeterminate");let Kt=T.querySelector("[data-judgment-progress-bar]");Kt&&(Kt.style.width="");let Pt=T.querySelector("[data-judgment-progress-percent]");Pt&&(Pt.textContent="\u2014");let At=T.querySelector("[data-judgment-progress-size]");At&&(At.textContent="\u2014");let ds=T.querySelector("[data-judgment-progress-note]");ds&&(ds.textContent="\u5DF2\u555F\u52D5\uFF0C\u7B49\u5F85\u9032\u5EA6\u56DE\u5831");let Yt=T.querySelector("[data-judgment-run]");Yt&&(Yt.hidden=!0);let as=T.querySelector("[data-judgment-downloads]");as&&(as.hidden=!0);let ns=T.querySelector("[data-judgment-current]");ns&&(ns.hidden=!1);return}let de={preparing:"\u6E96\u5099\u4E2D",planning:"\u8A08\u7B97\u5927\u5C0F",scanning:"\u6383\u63CF\u4E2D",checking:"\u6AA2\u67E5\u4E2D",downloading:"\u4E0B\u8F09\u4E2D",saving:"\u5132\u5B58\u4E2D",finalizing:"\u6574\u7406\u4E2D"},xe=de[X.phase]||"\u8655\u7406\u4E2D",me=Array.isArray(X.downloads)?X.downloads:[],we=me.length>0,Re=T.querySelector("[data-judgment-current]");Re&&(Re.hidden=we);let Qe=T.querySelector("[data-judgment-downloads]");if(Qe){Qe.hidden=!we;let Ke=T.querySelector("[data-judgment-downloads-count]");Ke&&(Ke.textContent=`${d(me.length)} \u500B\u9032\u884C\u4E2D`);let Tt=T.querySelector("[data-judgment-downloads-list]");Tt&&we&&(Tt.innerHTML=me.map(ot=>{let Kt=de[ot.phase]||xe||"\u8655\u7406\u4E2D",Pt=Number(ot.bytes_written),At=Number(ot.total_bytes),ds=Number.isFinite(At)&&At>0,Yt=ot.percent,as=Yt==null||Yt===""?ds&&Number.isFinite(Pt)?Pt/At*100:null:Number(Yt),ns=as===null||!Number.isFinite(as),Gs=ns?"\u2014":`${Math.min(100,Math.max(0,as)).toFixed(as>=10?0:1)}%`,$s=ds?`${Oe(Pt)} / ${Oe(At)}`:Number.isFinite(Pt)&&Pt>0?Oe(Pt):"\u2014";return`<div class="processing-download-active-item">
              <div class="processing-download-active-line">
                <strong class="mono">${r(ot.month||"\u2014")}</strong>
                <span class="processing-download-active-file mono" title="${r(ot.filename||"")}">${r(ot.filename||"\u2014")}</span>
                <span class="processing-download-active-percent mono">${r(Gs)}</span>
              </div>
              <div class="processing-download-active-track${ns?" is-indeterminate":""}"><span style="width:${ns?"":`${Math.min(100,Math.max(0,as)).toFixed(1)}%`}"></span></div>
              <div class="processing-download-active-meta">
                <span>${r(Kt)}</span>
                <span>${r($s)}</span>
              </div>
            </div>`}).join(""))}let Je=T.querySelector("[data-judgment-progress-phase]");Je&&(Je.textContent=xe);let bt=X.month||"",As=T.querySelector("[data-judgment-progress-month]");As&&(As.textContent=bt||"\u2014");let qs=X.filename||"",vt=T.querySelector("[data-judgment-progress-filename]");vt&&(vt.textContent=qs||"\u2014",vt.title=qs);let It=new Map;for(let Ke of me)Ke.month&&It.set(String(Ke.month),{percent:Ke.percent,phase:Ke.phase});bt&&!It.has(bt)&&It.set(bt,{percent:X.percent,phase:X.phase}),$.querySelectorAll(".judgment-month.is-active").forEach(Ke=>{Ke.classList.remove("is-active","is-downloading"),Ke.removeAttribute("aria-current"),Ke.style.removeProperty("--month-progress")});for(let[Ke,Tt]of It){let ot=$.querySelector(`[data-judgment-month-key="${Ke}"]`);if(!ot)continue;ot.classList.add("is-active"),(Tt?.phase==="downloading"||Tt?.phase==="saving")&&ot.classList.add("is-downloading"),ot.setAttribute("aria-current","true");let Kt=Number(Tt?.percent);Number.isFinite(Kt)&&ot.style.setProperty("--month-progress",`${Math.min(100,Math.max(0,Kt)).toFixed(1)}%`)}let ss=Number(X.bytes_written),Rs=Number(X.total_bytes),la=Number.isFinite(Rs)&&Rs>0,da=null,ua=X.percent;ua!=null&&ua!==""&&Number.isFinite(Number(ua))?da=Number(ua):la&&Number.isFinite(ss)&&(da=ss/Rs*100);let Us=da===null;T.classList.toggle("is-indeterminate",Us);let jn=T.querySelector("[data-judgment-progress-bar]");jn&&(jn.style.width=Us?"":`${Math.min(100,Math.max(0,da)).toFixed(1)}%`);let Ya=T.querySelector("[data-judgment-progress-percent]");if(Ya){let Ke=Us?null:Math.min(100,Math.max(0,da));Ya.textContent=Ke===null?"\u2014":`${Ke.toFixed(Ke>=10?0:1)}%`}let ls=T.querySelector("[data-judgment-progress-size]");if(ls){let Ke=Number.isFinite(ss)&&ss>0?Oe(ss):"\u2014";ls.textContent=la?`${Ke} / ${Oe(Rs)}`:Ke}let Ls=T.querySelector("[data-judgment-progress-note]");if(Ls){let Ke=[],Tt=Number(X.candidate_index),ot=Number(X.candidate_total);Number.isFinite(Tt)&&Tt>0&&Number.isFinite(ot)&&ot>0&&Ke.push(`\u7B2C ${d(Tt)} / ${d(ot)} \u500B\u6708`),X.fileset_id&&Ke.push(`fileset ${X.fileset_id}`),X.message&&X.phase!=="downloading"&&Ke.push(String(X.message)),Ls.textContent=Ke.join(" \xB7 ")}let Xa=T.querySelector("[data-judgment-run]"),Za=X.run_files_total!==null&&X.run_files_total!==void 0;if(Xa&&(Xa.hidden=!Za,Za)){let Ke=Number(X.run_files_total)||0,Tt=Number(X.run_files_done)||0,ot=X.run_bytes_total===null||X.run_bytes_total===void 0?null:Number(X.run_bytes_total),Kt=Number(X.run_bytes_done)||0,Pt=X.run_percent,At=Pt==null||Pt===""?null:Number(Pt),ds=T.querySelector("[data-judgment-run-bar]");ds&&(ds.style.width=At===null||!Number.isFinite(At)?"":`${Math.min(100,Math.max(0,At)).toFixed(1)}%`);let Yt=T.querySelector("[data-judgment-run-percent]");Yt&&(Yt.textContent=At===null||!Number.isFinite(At)?"\u2014":`${At.toFixed(At>=10?0:1)}%`);let as=T.querySelector("[data-judgment-run-files]");as&&(as.textContent=`${d(Tt)} / ${d(Ke)} \u500B\u6708`);let ns=T.querySelector("[data-judgment-run-size]"),Gs=X.phase==="planning";ns&&(ot!==null&&ot>0?ns.textContent=`\u5DF2\u4E0B\u8F09 ${Oe(Kt)} / ${Oe(ot)}`:ns.textContent=`\u5DF2\u4E0B\u8F09 ${Oe(Kt)} \xB7 ${Gs?"\u7E3D\u91CF\u8A08\u7B97\u4E2D":"\u7E3D\u91CF\u672A\u77E5"}`);let $s=T.querySelector("[data-judgment-run-elapsed]");$s&&($s.textContent=`\u5DF2\u82B1 ${yn(X.elapsed_seconds)}`);let Qs=T.querySelector("[data-judgment-run-eta]");if(Qs){let Js=Number(X.eta_seconds),ei=Number(X.estimated_total_seconds);Number.isFinite(Js)&&Js>=0?Qs.textContent=`\u5269\u9918 ${yn(Js)} \xB7 \u9810\u4F30\u7E3D\u8A08 ${yn(ei)}`:Qs.textContent=Gs&&(X.run_bytes_total===null||X.run_bytes_total===void 0)?"\u5269\u9918\u6642\u9593\uFF1A\u8A08\u7B97\u4E2D":"\u5269\u9918\u6642\u9593\uFF1A\u2014"}}},ve=()=>{if(_!=="judgment_download")return;let $=o.querySelector("[data-judgment-months-slot]");if($){let T=Array.isArray(L?.months)?L.months:[];w&&!L?($.innerHTML=Fe({tone:"danger",title:"\u6708\u4EFD\u72C0\u614B\u8B80\u53D6\u5931\u6557",text:r(w)}),delete $.dataset.judgmentMonthCount):L?$.dataset.judgmentMonthCount!==String(T.length)?($.innerHTML=ff(L),$.dataset.judgmentMonthCount=String(T.length)):bf($,L):($.querySelector(".judgment-months-loading")||($.innerHTML=ko()),delete $.dataset.judgmentMonthCount)}if(L){let T=_o(L),X=D!==T.pending;D=T.pending;let Se=(m?.workflows||[]).find(de=>de.id==="judgment_download");Se&&(Se.update_count=T.pending,Se.update_available=T.pending>0);let Ae=o.querySelector("[data-processing-update-notice]");if(Ae)if(T.pending<=0)Ae.remove();else{let de=Ae.querySelector("[data-processing-update-count]");de&&(de.innerHTML=`${g("refresh",10)}${d(T.pending)}`);let xe=Ae.querySelector("[data-processing-update-message]");xe&&(xe.textContent=`\u5224\u6C7A\u5F85\u88DC\u9F4A ${d(T.pending)} \u500B\u6708`)}X&&m&&Lr(m)}W()},ge=()=>{let $=Array.isArray(le?.hosts)?le.hosts:[];return JSON.stringify({loading:!$.length&&B,error:!$.length&&be?be.message||String(be):"",active:le?.active_host_id??null,hosts:$.map(T=>({id:T.id,name:T.name,url:T.base_url,status:T.status,detail:T.detail,embedding:T.embedding_model,chat:T.chat_model,models:(T.models||[]).map(X=>X.name)}))})},Ve=()=>{let $=o.querySelector("[data-processing-ollama]");if(!$||ue)return;let T=ge();$.dataset.ollamaSignature!==T&&($.dataset.ollamaSignature=T,$.innerHTML=Of(le,B,le?null:be))},nt=()=>{let T=((m?.sections||[]).find(X=>X.key==="legal")?.stages||[]).find(X=>X.key==="legal_qdrant");return mo(T?.model?.label||"")},tt=()=>{let $=o.querySelector("[data-processing-embedding-strip]");if(!$)return;let T=Array.isArray(le?.hosts)?le.hosts:[],X=[];for(let we of T)if(we.status==="operational")for(let Re of we.models||[])Array.isArray(Re.capabilities)&&Re.capabilities.includes("embedding")&&X.push({hostId:Number(we.id),model:Re.name,label:mo(`${we.name||we.base_url||`\u4E3B\u6A5F ${we.id}`}:${Re.name}`),baseUrl:we.base_url||""});let Se=nt(),Ae=T.find(we=>Number(we.id)===Number(le?.active_host_id)),de=X.map(we=>{let Re=we.label===Se;return`<button class="rag-model-button${Re?" is-active":""}" type="button"
        data-processing-action="select-embedding-model"
        data-host-id="${we.hostId}"
        data-model="${r(we.model)}"
        title="${r(we.label)}"
        aria-pressed="${Re?"true":"false"}"
        ${Ue?"disabled":""}>
        <span class="rag-model-state" aria-hidden="true"></span>
        <span>${r(we.label)}</span>
        ${Re?'<span class="rag-model-current">\u4F7F\u7528\u4E2D</span>':""}
      </button>`});Se&&!X.some(we=>we.label===Se)&&de.unshift(`<button class="rag-model-button is-active is-static" type="button" aria-pressed="true" disabled>
          <span class="rag-model-state" aria-hidden="true"></span>
          <span>${r(Se)}</span>
          <span class="rag-model-current">\u4F7F\u7528\u4E2D</span>
        </button>`);let xe=X.length?`<div class="rag-model-buttons">${de.join("")}</div>`:`<p class="rag-model-empty">${B?"\u8B80\u53D6\u7DDA\u4E0A\u4E3B\u6A5F\u8207 Embedding model\u2026":be?`\u7121\u6CD5\u8B80\u53D6\u7DDA\u4E0A\u4E3B\u6A5F\uFF1A${r(be.message||String(be))}`:"\u76EE\u524D\u6C92\u6709\u53EF\u7528\u7684 Embedding model\u3002"}</p>`,me=`<div class="processing-embedding-strip rag-model-strip">
      <div class="rag-model-strip-head">
        <span class="rag-model-strip-title">${g("brain",13)} Embedding \u4E3B\u6A5F\uFF0F\u6A21\u578B</span>
        ${Ae?.base_url?`<span class="rag-model-strip-base mono">${r(Ae.base_url)}</span>`:""}
        <span class="rag-model-strip-current">\u76EE\u524D\uFF1A<strong>${r(Se||"\u2014")}</strong></span>
        <button class="btn btn-ghost btn-sm rag-model-refresh" type="button"
          data-processing-action="refresh-embedding-models"
          ${B?"disabled":""}>
          ${g("refresh",12)}<span>\u6AA2\u67E5\u6A21\u578B</span>
        </button>
      </div>
      ${xe}
      <p class="rag-model-hint">\u9EDE\u9078 <span class="mono">\u4E3B\u6A5F:\u6A21\u578B</span> \u5207\u63DB Embedding\uFF1B\u9078\u53D6\u5F8C\u6703\u6210\u70BA\u7B2C\u4E00\u512A\u5148\uFF0C\u5176\u4ED6\u4E3B\u6A5F\u4F9D\u5E8F\u4F5C\u70BA\u5099\u63F4\u3002\u5207\u63DB\u6A21\u578B\u5F8C\u65E2\u6709\u7D22\u5F15\u53EF\u80FD\u9700\u8981\u91CD\u5EFA\u3002</p>
    </div>`;$.innerHTML!==me&&($.innerHTML=me)},yt=$=>{let T=o.querySelector('[data-import-timeline="judgment"]');if(!T)return;let X=String($?.active_month||""),Se=String($?.processing_month||"");T.querySelectorAll(".processing-month").forEach(Qe=>{let Je=!!X&&Qe.dataset.month===X;Qe.classList.toggle("is-current",Je),Qe.classList.toggle("is-processing-current",!!Se&&Qe.dataset.month===Se),Je?Qe.setAttribute("aria-current","true"):Qe.removeAttribute("aria-current")});let Ae=T.querySelector(".index-current-row");if(!X||!$?.active_archive){Ae&&Ae.remove();return}let de=m?.workflows?.find(Qe=>Qe.id==="judgment_import")?.import_timeline?.stage_labels||{},xe=yd({activeMonth:X,activeArchive:$.active_archive,activePhase:$.active_phase||"",processingMonth:$.processing_month||"",processingArchive:$.processing_archive||"",stageLabels:de});if(Ae){Ae.innerHTML=xe;return}let me=document.createElement("div");me.className="index-current-row",me.innerHTML=xe;let we=T.querySelector(":scope > .side-card-head");if(we){we.insertAdjacentElement("afterend",me);return}let Re=T.querySelector(".judgment-months");Re&&Re.prepend(me)},he=$=>{let T=Number($?.state_mtime_ns);return Number.isFinite(T)?T:-1},We=$=>{let T=String($?.active_month||"");return/^\d{6}$/.test(T)?Number(T):-1},lt=$=>{if(!$)return;let T=he($);if(T>=0&&T<pe){K?.active_month&&yt(K);return}T>=0&&(pe=T);let X=String($.active_month||"");if(!!($.run_id&&$.run_id===K?.run_id)&&We($)>=0&&We($)<We(K)){let Ae={...$,active_month:K.active_month,active_archive:K.active_archive};K=Ae,yt(Ae);return}if(!X&&$.run_status==="running"){K?.active_month&&K?.run_id===$.run_id?yt(K):(K=$,yt($));return}K=$,yt($)},it=$=>{let T=$?.active_import;if(T){lt(T);return}K?.active_month&&yt(K)},dt=()=>{if(!(h||A)){if(t){E=window.setInterval(()=>{h||ts({silent:!0,cached:!0})},3e4);return}A=Bt(["processing","judgment-download","system-usage","ollama","court-check","law-version-check"],($,T)=>{if(!h){if($==="processing"){T?.snapshot?.live?Ta(T.snapshot):T?.snapshot?ca(T.snapshot,{silent:!0}):ts({silent:!0,cached:!0});return}if($==="judgment-download"){_==="judgment_download"&&V({quiet:!0,payload:T?.snapshot||null});return}if($==="system-usage"){_==="index_versions"&&ae({quiet:!0,force:!0,payload:T?.snapshot||null});return}if($==="ollama"){go.has(_)&&Ge({quiet:!0,payload:T?.snapshot||null});return}if($==="court-check"){_==="normalize_courts"&&ie({quiet:!0,force:!0,payload:T?.snapshot||null});return}$==="law-version-check"&&_==="backfill_law_articles"&&ye({quiet:!0,force:!0,payload:T?.snapshot||null})}},{onProgress:($,T)=>{if($!=="processing")return;let X=T?.event;X&&Mn(X)},onError:()=>{m||ts({silent:!0,cached:!0})}})}},$e=()=>{A&&(A(),A=null)},Te=async $=>{if(Ue)return;let[T,...X]=String($||"").split("|"),Se=Number(T),Ae=X.join("|");if(!Se||!Ae){tt();return}let de=(le?.hosts||[]).find(me=>Number(me.id)===Se);if(!de){tt();return}let xe=mo(`${de.name||de.base_url||`\u4E3B\u6A5F ${de.id}`}:${Ae}`);if(xe===nt()){tt();return}if(!window.confirm(`\u5207\u63DB Embedding \u70BA ${xe}\uFF1F

\u5207\u63DB\u6A21\u578B\u5F8C\uFF0C\u65E2\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u8207\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u53EF\u80FD\u4E0D\u76F8\u5BB9\uFF0C\u9700\u8981\u91CD\u65B0\u5EFA\u7ACB\u7D22\u5F15\u3002`)){tt();return}Ue=!0,tt();try{await H.selectOllamaModel(Se,{model:Ae,role:"embedding"});let me=(le?.hosts||[]).map(Re=>Number(Re.id)),we=[Se,...me.filter(Re=>Re!==Se)];await H.reorderOllamaHosts(we),q(`\u5DF2\u5207\u63DB Embedding \u70BA ${xe}\u3002`,"ok",6e3),le=null,await Ge({quiet:!0}),await ts({silent:!0})}catch(me){q(me.message||"\u7121\u6CD5\u5207\u63DB Embedding model\u3002","danger",7e3),await Ge({quiet:!0})}finally{Ue=!1,tt()}},Ge=async({quiet:$=!1,button:T=null,payload:X=null}={})=>{if(!(h||B)){if(t){B=!1,be=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u8A2D\u5B9A\u3002"),Ve(),tt();return}B=!0,be=null,le||(Ve(),tt()),T&&qe(T,!0,"\u6AA2\u67E5\u4E2D\u2026");try{let Se=X||await H.ollamaHosts();if(h)return;le=Se}catch(Se){if(h)return;be=Se,$||q(Se.message||"\u7121\u6CD5\u6AA2\u67E5 llama-server \u4E3B\u6A5F\u3002","danger",6e3)}finally{h||(B=!1,T&&qe(T,!1),Ve(),tt())}}},He=async $=>{if(Ne)return;let T=(le?.hosts||[]).map(de=>Number(de.id)),X=$.map(de=>Number(de));if(!X.length||X.length!==T.length||X.every((de,xe)=>de===T[xe])){Ve();return}Ne=!0;let Se=new Map((le?.hosts||[]).map(de=>[Number(de.id),de])),Ae=X.map(de=>Se.get(de)).filter(Boolean);if(le&&Ae.length===T.length){le={...le,hosts:Ae,active_host_id:X[0]};let de=o.querySelector("[data-processing-ollama]");de&&(de.dataset.ollamaSignature=""),Ve()}try{await H.reorderOllamaHosts(X),q("\u5DF2\u66F4\u65B0 llama-server \u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u3002","ok",3500)}catch(de){q(de.message||"\u7121\u6CD5\u66F4\u65B0 llama-server \u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u3002","danger",6e3),await Ge({quiet:!0})}finally{Ne=!1}},Ut=()=>{let $=o.querySelector("[data-processing-ollama]");$&&($.dataset.ollamaSignature=""),Ve()},wt=()=>{let $=Ie;if(!$)return;if(o.querySelector(`[data-ollama-host][data-host-id="${$.hostId}"]`)?.classList.remove("is-dragging"),$.captureTarget?.hasPointerCapture?.($.pointerId))try{$.captureTarget.releasePointerCapture($.pointerId)}catch{}document.documentElement.classList.remove("processing-ollama-dragging"),window.removeEventListener("pointermove",kt),window.removeEventListener("pointerup",St),window.removeEventListener("pointercancel",I),Ie=null,ue=0},kt=$=>{let T=Ie;if(!T||$.pointerId!==T.pointerId)return;if(!T.dragging){if(Math.hypot($.clientX-T.startX,$.clientY-T.startY)<5)return;T.dragging=!0,ue=T.hostId,Ee=!1,o.querySelector(`[data-ollama-host][data-host-id="${T.hostId}"]`)?.classList.add("is-dragging"),document.documentElement.classList.add("processing-ollama-dragging")}$.preventDefault();let X=64;$.clientY<X?window.scrollBy(0,-12):$.clientY>window.innerHeight-X&&window.scrollBy(0,12);let Se=o.querySelector("[data-ollama-list]"),Ae=document.elementFromPoint($.clientX,$.clientY)?.closest?.("[data-ollama-host]");if(!Se||!Ae||!Se.contains(Ae))return;let de=Se.querySelector(`[data-ollama-host][data-host-id="${T.hostId}"]`);if(!de||de===Ae)return;let xe=Ae.getBoundingClientRect(),me=$.clientY>xe.top+xe.height/2;Se.insertBefore(de,me?Ae.nextSibling:Ae),Ee=!0},St=$=>{let T=Ie;if(!T||$.pointerId!==T.pointerId)return;let X=T.dragging,Se=Ee,Ae=o.querySelector("[data-ollama-list]"),de=X&&Ae?[...Ae.querySelectorAll("[data-ollama-host]")].map(xe=>Number(xe.dataset.hostId)):[];wt(),X&&Se&&de.length&&He(de)},I=()=>{let $=!!Ie?.dragging;wt(),$&&Ut()},U=$=>{if($.button!==0||$.pointerType==="mouse"&&$.buttons!==1||Ne||Ie)return;let T=$.target.closest("[data-ollama-host]");if(!T||!o.contains(T)||$.target.closest("button")||$.pointerType==="touch"&&!$.target.closest(".processing-ollama-handle"))return;let X=Number(T.dataset.hostId)||0;if(X){$.preventDefault(),ue=X,Ie={hostId:X,pointerId:$.pointerId,startX:$.clientX,startY:$.clientY,dragging:!1,captureTarget:T};try{T.setPointerCapture($.pointerId)}catch{}window.addEventListener("pointermove",kt,{passive:!1}),window.addEventListener("pointerup",St),window.addEventListener("pointercancel",I)}},V=async({quiet:$=!1,payload:T=null}={})=>{if(!M){M=!0,!L&&_==="judgment_download"&&ve();try{L=T||await H.judgmentDownloadStatus(),w=null}catch(X){w=X.message||"\u8B80\u53D6\u6708\u4EFD\u72C0\u614B\u5931\u6557\u3002",$||q(w,"danger",7e3)}finally{M=!1,_==="judgment_download"&&ve()}}},ae=async({quiet:$=!0,force:T=!1,payload:X=null}={})=>{if(!N){if(t){N=!1,ne=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Qdrant \u5BB9\u5668\u3001volume \u8207\u4E3B\u6A5F\u5132\u5B58\u8CC7\u8A0A\u3002"),_==="index_versions"&&xt();return}if(!(!T&&Q&&Date.now()-ce<3e4)){N=!0;try{Q=X||await H.systemUsage(),ne=null,ce=Date.now()}catch(Se){ne=Se.message||"\u7121\u6CD5\u53D6\u5F97 Qdrant \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u3002",$||q(ne,"danger",7e3)}finally{N=!1,_==="index_versions"&&xt()}}}},ie=async({quiet:$=!0,force:T=!1,payload:X=null}={})=>{if(!P&&!(!T&&ee&&Date.now()-C<6e4)){P=!0;try{ee=X||await H.checkCourts(),S=null,C=Date.now()}catch(Se){S=Se.message||"\u7121\u6CD5\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31\u3002",$||q(S,"danger",7e3)}finally{P=!1,_==="normalize_courts"&&xt()}}},ye=async({quiet:$=!0,force:T=!1,button:X=null,payload:Se=null}={})=>{if(!O&&!(!T&&J&&Date.now()-oe<6e4)){O=!0,X&&qe(X,!0,"\u6AA2\u67E5\u4E2D\u2026");try{if(J=Se||await H.checkLawVersions(),z=null,oe=Date.now(),!$){let Ae=J.totals||{},de=Number(Ae.needs_backfill_versions)||0,xe=Number(Ae.backfillable_versions)||0,me=Number(Ae.blocked_versions)||0;de>0?q(`\u6AA2\u67E5\u5B8C\u6210\uFF1A\u9700\u8981\u5EFA\u7ACB ${de} \u500B\u7248\u672C\u7684\u689D\u6587\u6B77\u53F2\uFF08\u53EF\u5EFA\u7ACB ${xe}\u3001\u7F3A\u539F\u59CB\u6A94 ${me}\uFF09\u3002`,me>0?"danger":"warn",7e3):q(`\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D ${Number(Ae.versions)||0} \u500B\u7248\u672C\u90FD\u5DF2\u6709\u6B77\u53F2\u689D\u6587\uFF0C\u4E0D\u9700\u8981\u5EFA\u7ACB\u3002`,"ok",5e3)}}catch(Ae){z=Ae.message||"\u7121\u6CD5\u6AA2\u67E5\u689D\u6587\u6B77\u53F2\u72C0\u614B\u3002",$||q(z,"danger",7e3)}finally{O=!1,X&&qe(X,!1)}}},Le=$=>Array.from(o.querySelectorAll("[data-stage-key]")).find(T=>T.dataset.stageKey===$)||null,et=$=>{if(!$)return;k.add($);let T=Array.from(o.querySelectorAll(".processing-wf-stage[data-processing-stage]")).find(X=>X.dataset.processingStage===$);T&&(T.open=!0,T.scrollIntoView({behavior:"smooth",block:"center"}))},Be=()=>{v&&(window.clearTimeout(v),v=0),ke&&(ke="",u.hidden=!0,o.querySelectorAll("[data-stage-key]").forEach($=>{$.classList.remove("is-stage-hovered")}))},ze=$=>{let T=$.dataset.stageKey||"";if(!T)return;ke=T,o.querySelectorAll("[data-stage-key]").forEach(As=>{As.classList.toggle("is-stage-hovered",As.dataset.stageKey===T)});let X=$.dataset.stageStatusKey||"idle",Se=$.dataset.stageStatus||ra(X).label,Ae=$.dataset.stageColor||"var(--accent)",de=Number($.dataset.stageUpdate)||0,xe=Number($.dataset.stagePending)||0,me=$.dataset.stageContributionLabel||"\u6574\u9AD4\u5360\u6BD4";u.innerHTML=`<div class="processing-stage-tooltip-head">
      <span class="processing-stage-tooltip-swatch" style="background:${r(Ae)}"></span>
      <strong>${r($.dataset.stageLabel||T)}</strong>
      ${cs(X,Se)}
    </div>
    <div class="processing-stage-tooltip-meta">
      <span>\u968E\u6BB5\u9032\u5EA6 <strong>${r($.dataset.stagePercent||"\u2014")}</strong></span>
      <span>${r(me)} <strong>${r($.dataset.stageContribution||"\u2014")}</strong></span>
      <span class="mono">${r($.dataset.stageDuration||"\u2014")}</span>
    </div>
    <div class="processing-stage-tooltip-counts">${r($.dataset.stageCounts||"\u2014")}</div>
    ${de||xe?`<div class="processing-stage-tooltip-badges">
            ${de?`<span class="processing-wf-count is-update">${g("refresh",11)}<strong>${d(de)}</strong><span>\u53EF\u66F4\u65B0</span></span>`:""}
            ${xe?`<span class="processing-wf-count is-pending">${g("clock",11)}<strong>${d(xe)}</strong><span>\u5F85\u57F7\u884C</span></span>`:""}
          </div>`:""}
    ${$.dataset.stageMessage?`<div class="processing-stage-tooltip-message">${r($.dataset.stageMessage)}</div>`:""}`,u.hidden=!1;let we=Math.min(300,Math.max(220,window.innerWidth-24));u.style.width=`${we}px`;let Re=$.getBoundingClientRect(),Qe=Math.min(window.innerWidth-we-12,Math.max(12,Re.left)),Je=Re.top-u.offsetHeight-10,bt=Je>=12?Je:Math.min(window.innerHeight-u.offsetHeight-12,Re.bottom+10);u.style.left=`${Qe}px`,u.style.top=`${Math.max(12,bt)}px`},st=$=>{ke!==($.dataset.stageKey||"")&&(v&&(window.clearTimeout(v),v=0),v=window.setTimeout(()=>{v=0,!(h||!$.isConnected)&&ze($)},100))},ut=$=>{if($.target.closest(".is-failure-tip")){Be();return}if($.target.closest(".processing-wf-rail"))return;let T=$.target.closest("[data-stage-key]");!T||!o.contains(T)||T.contains($.relatedTarget)||st(T)},Ye=$=>{let T=$.target.closest("[data-stage-key]");if(!T||!o.contains(T)||T.contains($.relatedTarget))return;let X=$.relatedTarget?.closest?.("[data-stage-key]");X&&X.dataset.stageKey===T.dataset.stageKey||Be()},Ma=$=>Array.isArray($?.active_runs)&&$.active_runs.length||($?.workflows||[]).some(T=>T.active_run)?!0:String($?.update?.status||"")==="running",oa=()=>{o.querySelectorAll('[data-processing-action="stop"]').forEach($=>qe($,!0,"\u505C\u6B62\u4E2D\u2026")),c&&qe(c,!0,"\u505C\u6B62\u4E2D\u2026")},Wr=()=>{o.querySelectorAll('[data-processing-action="stop"]').forEach($=>qe($,!1)),c&&qe(c,!1)},Ln=new Set(["refresh","open-stage","refresh-judgment-months","refresh-court-check","refresh-law-version-check"]),Qa=()=>{t&&(i.querySelectorAll("[data-processing-action]").forEach($=>{Ln.has($.dataset.processingAction||"")||("disabled"in $&&($.disabled=!1),$.removeAttribute("disabled"),$.classList.add("is-demo-locked"),$.setAttribute("aria-disabled","true"),$.removeAttribute("title"),$.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u8207\u8A2D\u5B9A\u7531\u7BA1\u7406\u8005\u64CD\u4F5C")}),i.querySelectorAll("[data-ollama-action], [data-processing-embedding-select]").forEach($=>{$.disabled=!0,$.classList.add("is-demo-locked"),$.removeAttribute("title"),$.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996"}))},hs=$=>{let T=$.capabilities||{};l&&!Ma($)&&(l=!1,Wr()),!p&&c&&(c.hidden=!T.can_stop_update),l&&oa(),Qa()},xt=()=>{if(!m)return;m.slim&&ts({silent:!0,cached:!0});let $=Mr(m,_,Y(),k);$!==y&&($n(o,$),y=$),ve(),Ve(),tt(),it(m),Qa()},ca=($,{silent:T=!1}={})=>{if(h||!$||$.slim&&m&&!m.slim)return;let X=Date.parse($.generated_at||""),Se=Date.parse(m?.generated_at||"");if(Number.isFinite(X)&&Number.isFinite(Se)&&X<Se)return;if(fs){let me=($.workflows||[]).find(we=>we.id===fs);Tr(me,na)&&(fs="",na="")}m=$,window.dispatchEvent(new CustomEvent("judgment:processing-pending",{detail:{count:Number($.capabilities?.unprocessed_archives)||0,index_pending:Number($.capabilities?.index_pending_months)||0,legal_index_pending:Number($.capabilities?.legal_index_pending_count)||0}}));let Ae=new Map;for(let me of $.sections||[])for(let we of me.stages||[])Ae.set(`${me.key}-${we.key}`,we);for(let[me,we]of gs){if(we.kind!=="upgrade")continue;let Re=Ae.get(me);if(Re){if(Re.phase==="failed"||Re.phase==="running"&&Re.percent!==null){gs.delete(me);continue}if(Re.phase==="completed"){let Qe=Date.parse(Re.last_run?.started_at||"");Number.isFinite(Qe)&&Qe>=Number(we.startedAt||0)-1e3&&gs.delete(me)}}}Lr($);let de=Mr($,_,Y(),k);if(de!==y&&($n(o,de),y=de),ve(),Ve(),ke){let me=Le(ke);me?ze(me):Be()}let xe=o.querySelector("[data-processing-updated-at]");if(xe){let me=_e($.generated_at);xe.textContent!==me&&(xe.textContent=me)}if(hs($),tt(),it($),!t&&!le&&!B&&Ge({quiet:!0}),se.length){let me=se.splice(0);for(let we of me)Mn(we)}},Kr=$=>{if(G=$,typeof requestAnimationFrame>"u"){let T=G;G=null,T&&Ta(T);return}F||(F=requestAnimationFrame(()=>{F=0;let T=G;G=null,T&&Ta(T)}))},Mn=$=>{if(!$)return;if(!m){se.push($),se.length>100&&se.shift();return}let T=String($.run_id||""),X=Number($.seq)||0;if(T&&T===re&&X>0&&X<=R)return;T&&T!==re&&(re=T,R=0),X>0&&(R=X);let Se=String($.workflow_id||"judgment_import"),Ae=String($.month||"").replace(/\D/g,"").slice(0,6),de=(m.workflows||[]).find(Je=>Je.id===Se);if(!de)return;de.progress||(de.progress={stages:[]}),Array.isArray(de.progress.stages)||(de.progress.stages=[]);let xe=String($.stage||""),me=xe?de.progress.stages.find(Je=>String(Je.key)===xe):null,we=String(de.progress.run_id||"")===String($.run_id||"");if(me&&$.type==="stage_progress"){let Je=Number($.current),bt=Number(me.current);we&&$.status==="running"&&Number.isFinite(Je)&&Number.isFinite(bt)&&Je<bt||($.status&&(me.status=String($.status)),$.current!==void 0&&(me.current=Number($.current)||0),$.total!==void 0&&(me.total=Number($.total)||0),$.percent!==void 0&&(me.percent=Number($.percent)||0),$.message&&(me.message=String($.message)))}if(me&&$.extra&&typeof $.extra=="object")for(let Je of["financial_processed","financial_matched","financial_percent"])$.extra[Je]!==void 0&&(me[Je]=Number($.extra[Je])||0);if($.type==="stage_progress"&&$.overall_percent!==void 0){let Je=Number($.overall_percent)||0,bt=Number(de.progress.overall_percent)||0;de.progress.overall_percent=we?Math.max(bt,Je):Je}$.type!=="run_finished"&&(de.progress.run_status="running"),($.type==="archive_started"||$.type==="stage_progress")&&!de.active_run&&$.run_id&&(de.active_run={id:$.run_id,status:"running",started_at:$.timestamp,message:$.message||""}),$.type==="run_finished"&&(de.active_run=null,de.progress.run_status=String($.status||"success"),de.can_run=!0);let Re=[];Ae&&$.month_stages&&Re.push({month:Ae,import_stages:$.month_stages,import_overall:$.month_overall||""});let Qe=null;if($.type==="archive_started"&&Ae){let Je=Date.parse($.timestamp||"");Qe={active_month:Ae,active_archive:$.archive,active_phase:$.stage||"filter",processing_month:Ae,processing_archive:$.archive,run_id:$.run_id,run_status:"running",state_mtime_ns:Number.isFinite(Je)?Je*1e6:Date.now()*1e6}}else $.type==="run_finished"&&(Qe={...m.active_import||{},run_status:String($.status||"success")});Kr({live:!0,generated_at:$.timestamp,workflows:[{id:Se,active_run:de.active_run,last_run:de.last_run,progress:de.progress,can_run:de.can_run}],import_timeline_months:Re,active_import:Qe})},Ta=$=>{if(h||!$||!m)return;let T=new Map(($.workflows||[]).map(xe=>[xe.id,xe]));if(fs){let xe=T.get(fs);Tr(xe,na)&&(fs="",na="")}for(let xe of m.workflows||[]){let me=T.get(xe.id);if(me){if("active_run"in me&&(xe.active_run=me.active_run),"last_run"in me&&(xe.last_run=me.last_run),Array.isArray(me.recent_runs)&&(xe.recent_runs=me.recent_runs),"index_runtime"in me){let we=me.index_runtime;we&&!we.active_coverage&&xe.index_runtime?.active_coverage&&(we.active_coverage=xe.index_runtime.active_coverage),we&&!we.active_archive_coverage&&xe.index_runtime?.active_archive_coverage&&(we.active_archive_coverage=xe.index_runtime.active_archive_coverage),xe.index_runtime=we}if(me.progress){let we=me.progress,Re=xe.progress;if(xe.id==="judgment_import"&&Re?.run_id&&Re.run_id===we.run_id){let Qe=new Map((Re.stages||[]).map(Je=>[String(Je.key),Je]));for(let Je of we.stages||[]){let bt=Qe.get(String(Je.key));bt&&Je.status==="running"&&Number(Je.current)<Number(bt.current)&&(Je.current=bt.current,Je.total=bt.total,Je.percent=bt.percent,Je.message=bt.message)}we.overall_percent=Math.max(Number(Re.overall_percent)||0,Number(we.overall_percent)||0)}xe.progress=we}typeof me.can_run=="boolean"&&(xe.can_run=me.can_run)}}let X=xe=>{if(!xe||!Array.isArray($.import_timeline_months))return;let me=new Map((xe.months||[]).map(Re=>[String(Re.month),Re]));for(let Re of $.import_timeline_months){let Qe=me.get(String(Re.month));Qe&&(Qe.import_stages={...Qe.import_stages||{},...Re.import_stages||{}},Re.import_stage_progress&&(Qe.import_stage_progress={...Qe.import_stage_progress||{},...Re.import_stage_progress||{}}),Re.import_overall&&(Qe.import_overall=Re.import_overall))}let we={complete:0,incomplete:0,processing:0,empty:0};for(let Re of xe.months||[]){let Qe=String(Re.import_overall||"empty");we[Qe]=Number(we[Qe]||0)+1}xe.stage_summary=we};(xe=>{let me=(xe.workflows||[]).find(vt=>vt.id==="index_versions"),we=me?.index_runtime;if(!we||!Array.isArray(we.months))return;let Re=(xe.file_timelines||[]).find(vt=>vt.key==="judgment");if(!Re||!Array.isArray(Re.months))return;let Qe=(me.progress?.stages||[]).find(vt=>vt.key==="validate"),Je=["success","no_change"].includes(String(we.run_status||""))||String(we.run_status||"")!=="running"&&/alias\s*已切換/.test(String(Qe?.message||"")),bt=String(we.current?.month||""),As=new Map(Re.months.map(vt=>[String(vt.month),vt]));for(let vt of we.months){let It=As.get(String(vt.month||""));if(!It)continue;let ss=It.stages||(It.stages={}),Rs=String(vt.status||"");Rs==="running"||String(vt.month)===bt?(ss.qdrant="processing",It.overall="processing"):Rs==="success"&&ss.qdrant!=="complete"&&(ss.qdrant=Je?"complete":"incomplete",It.overall=Je?"complete":"incomplete")}let qs={complete:0,incomplete:0,processing:0,empty:0,update:0};for(let vt of Re.months){let It=String(vt.overall||"empty");qs[It]=Number(qs[It]||0)+1,vt.has_update&&(qs.update+=1)}Re.summary=qs})(m),X(m.import_timeline);for(let xe of m.workflows||[])xe.id==="judgment_import"&&X(xe.import_timeline);$.active_import&&(m.active_import=$.active_import),$.mode&&(m.mode=$.mode),$.generated_at&&(m.generated_at=$.generated_at),Lr(m);let Ae=Mr(m,_,Y(),k);Ae!==y&&($n(o,Ae),y=Ae),ve(),Ve(),tt(),it(m),hs(m);let de=o.querySelector("[data-processing-updated-at]");if(de&&$.generated_at){let xe=_e($.generated_at);de.textContent!==xe&&(de.textContent=xe)}},ts=async({silent:$=!1,cached:T=!1,slim:X=!1}={})=>{if(!(h||b)){b=!0;try{let Se=await H.processing({cached:T,slim:X});X&&n(Se),ca(Se,{silent:$})}catch(Se){if(h)return;let Ae=af(Se.message,m);Ae!==y&&($n(o,Ae),y=Ae),$||q(Se.message||"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u8655\u7406\u72C0\u614B\u3002","danger",6e3)}finally{b=!1}}},Yr=async($,T="")=>{if(p)return;p=!0,qe($,!0,"\u6AA2\u67E5\u4E2D\u2026");let X=Er[T]||"",Se=String($.dataset.sourceTypes||"").split(",").map(xe=>xe.trim()).filter(Boolean),Ae=Se.length?Se:X?[X]:[],de=$.dataset.stageId||"";de&&(gs.set(de,{kind:"check",phase:"updating",startedAt:Date.now()}),xt());try{let xe=await H.checkUpdates(Ae);if(xe&&xe.checking)de&&(gs.delete(de),xt()),q("\u5DF2\u6709\u66F4\u65B0\u6AA2\u67E5\u6B63\u5728\u9032\u884C\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u65B0\u6574\u7406\u3002","info",6e3);else if(Ae.length===1){let me=(xe.sources||{})[Ae[0]]||{},we=pd[T]||(Ae[0]==="judgment"?"\u5224\u6C7A":Ae[0]==="law"?"\u6CD5\u898F":Ae[0]==="order"?"\u547D\u4EE4":"\u8CC7\u6599");me.status==="error"?q(me.message||`${we}\u7248\u672C\u6AA2\u67E5\u5931\u6557`,me.details?.retryable?"warn":"danger",8e3):q(me.update_available?`${we}\u7DDA\u4E0A\u5DF2\u6709\u66F4\u65B0\u7248\u672C\u3002`:`${we}\u7DDA\u4E0A\u5DF2\u662F\u6700\u65B0\u7248\u672C\u3002`,me.update_available?"warn":"ok",6e3)}else if(Ae.length>1){let me=xe.sources||{},we=Ae.filter(Qe=>me[Qe]?.update_available),Re=Ae.filter(Qe=>me[Qe]?.status==="error");if(Re.length){let Qe=me[Re[0]]||{};q(Qe.message||`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF0C\u4F46\u6709 ${Re.length} \u9805\u6AA2\u67E5\u5931\u6557\u3002`,Qe.details?.retryable?"warn":"danger",8e3)}else q(we.length?`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A${we.length} \u9805\u6709\u66F4\u65B0\u3002`:"\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D\u7686\u70BA\u6700\u65B0\u3002",we.length?"warn":"ok",6e3)}else{let me=Number(xe.update_count)||0;q(me>0?`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A${me} \u9805\u6709\u66F4\u65B0\u3002`:"\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D\u7686\u70BA\u6700\u65B0\u3002",me>0?"warn":"ok",6e3)}if(!(xe&&xe.checking))for(let me of Ae)ho(Og[me]);de&&(gs.set(de,{kind:"check",phase:"updated",startedAt:Date.now()}),xt()),window.dispatchEvent(new CustomEvent("judgment:updates-changed")),await ts({silent:!0})}catch(xe){de&&(gs.delete(de),xt()),q(xe.message||"\u66F4\u65B0\u6AA2\u67E5\u5931\u6557\u3002","danger",7e3)}finally{p=!1,qe($,!1),m&&hs(m)}},Xr=async $=>{let T=Er[$]||"";if(!T)return!0;let X=null;try{X=await H.checkUpdates([T])}catch(Ae){return q(`\u7121\u6CD5\u5B8C\u6210\u7248\u672C\u6AA2\u67E5\uFF08${Ae.message||"\u7DB2\u8DEF\u932F\u8AA4"}\uFF09\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002`,"warn",7e3),!0}if(!X||X.checking)return X&&X.checking&&q("\u5DF2\u6709\u66F4\u65B0\u6AA2\u67E5\u6B63\u5728\u9032\u884C\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002","info",6e3),!0;let Se=(X.sources||{})[T];if(!Se)return!0;if(window.dispatchEvent(new CustomEvent("judgment:updates-changed")),Se.status==="up_to_date"&&!Se.update_available){let Ae=pd[$]||"\u8CC7\u6599",de=Se.checked_at?`\uFF08${_e(Se.checked_at)} \u6AA2\u67E5\uFF09`:"",xe=Dg[$]||"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u55CE\uFF1F";return window.confirm(`${Ae}\u7DDA\u4E0A\u6AA2\u67E5\u70BA\u6700\u65B0\u7248\u672C${de}\u3002

${xe}`)}return Se.status==="error"&&q(Se.message||"\u7248\u672C\u6AA2\u67E5\u5931\u6557\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002",Se.details?.retryable?"warn":"danger",8e3),!0},Mt=async($,T)=>{if(p)return;p=!0;let X=(m?.workflows||[]).find(de=>de.id===T);na=X?.active_run?.id||X?.last_run?.id||"",fs=T,Er[T]&&vd(T),qe($,!0,"\u57F7\u884C\u4E2D"),xt();let Se=$.dataset.stageId||"",Ae=!1;try{if(!await Xr(T))return;Se&&(gs.set(Se,{kind:"upgrade",phase:"upgrading",startedAt:Date.now()}),xt());let xe;try{xe=await H.startProcessingWorkflow(T)}catch(me){throw Se&&(gs.delete(Se),xt()),me}Ae=!0,q(`\u5DF2\u555F\u52D5\u300C${X?.label||T}\u300D\u6D41\u7A0B\u3002`,"ok",6e3),xe&&xe.run_id&&console.info("processing workflow started",xe),window.dispatchEvent(new CustomEvent("judgment:updates-changed")),ts({silent:!0}),window.setTimeout(()=>{if(fs!==T)return;let me=(m?.workflows||[]).find(we=>we.id===T);Tr(me,na)||(fs="",na="",m&&(hs(m),y="",xt())),ts({silent:!0})},12e4)}catch(de){q(de.message||"\u7121\u6CD5\u555F\u52D5\u5DE5\u4F5C\u6D41\u7A0B\u3002","danger",7e3)}finally{p=!1,Ae||ho(T),(!Ae||fs!==T)&&(fs="",na="",m?(hs(m),y="",xt()):qe($,!1))}},Zr=async $=>{if(!(p||l)){p=!0,l=!0,qe($,!0,"\u505C\u6B62\u4E2D\u2026");try{let T=await H.stopProcessingUpdate();for(let[X,Se]of gs)Se.kind==="upgrade"&&gs.delete(X);xt(),ts({silent:!0}),q(T.message||"\u5DF2\u9001\u51FA\u505C\u6B62\u8A0A\u865F\u3002","info",6e3)}catch(T){l=!1,qe($,!1),q(T.message||"\u7121\u6CD5\u505C\u6B62\u8CC7\u6599\u66F4\u65B0\u3002","danger",7e3)}finally{p=!1,l?oa():m&&hs(m)}}},Ja=$=>{let T=$.target.closest("[data-processing-action]");if(!T||T.disabled)return;if(t&&!Ln.has(T.dataset.processingAction||"")){$.preventDefault(),$.stopPropagation(),q("\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u8207\u8A2D\u5B9A\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002","info",4e3);return}T.closest(".processing-wf-rail")&&($.preventDefault(),$.stopPropagation());let X=T.dataset.processingAction;if(X==="run-workflow"&&m?.capabilities?.can_start_workflow===!1){$.preventDefault(),$.stopPropagation(),q(m.capabilities.start_blocked_reason||"\u76EE\u524D\u6709\u8655\u7406\u7A0B\u5E8F\u57F7\u884C\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","info",5e3);return}if(X==="refresh")ts({silent:!1,cached:t});else if(X==="open-stage")et(T.dataset.stageId||"");else if(X==="refresh-judgment-months")V({quiet:!1});else if(X==="refresh-index-storage")ae({quiet:!1,force:!0});else if(X==="refresh-court-check")ie({quiet:!1,force:!0});else if(X==="refresh-law-version-check")ye({quiet:!1,force:!0,button:T});else if(X==="refresh-ollama")Ge({quiet:!1,button:T});else if(X==="refresh-embedding-models")Ge({quiet:!1,button:T});else if(X==="select-embedding-model"){let Se=T.dataset.hostId||"",Ae=T.dataset.model||"";Te(`${Se}|${Ae}`)}else if(X==="move-ollama-host"){let Se=le?.hosts||[],Ae=Se.findIndex(we=>Number(we.id)===Number(T.dataset.hostId)),de=T.dataset.direction,xe=de==="up"?Ae-1:de==="down"?Ae+1:-1;if(Ae<0||xe<0||xe>=Se.length)return;let me=Se.map(we=>Number(we.id));[me[Ae],me[xe]]=[me[xe],me[Ae]],He(me)}else if(X==="check-updates")Yr(T,T.dataset.workflowId||"");else if(X==="run-workflow"){let Se=T.dataset.workflowId||"";Mt(T,Se)}else X==="stop"&&Zr(T)},Va=($,{scroll:T=!1}={})=>{if(_=id.includes($)?$:"overview",Lt("processing",_),m){Lr(m);let X=Mr(m,_,Y(),k);if($n(o,X),y=X,ve(),Ve(),tt(),it(m),ke){let Se=Le(ke);Se?ze(Se):Be()}Qa(),T&&o.scrollIntoView({behavior:"smooth",block:"start"})}!t&&go.has(_)&&Ge({quiet:!0}),_==="judgment_download"&&V({quiet:!0}),_==="index_versions"&&(t?(ne=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Qdrant \u5BB9\u5668\u3001volume \u8207\u4E3B\u6A5F\u5132\u5B58\u8CC7\u8A0A\u3002"),N=!1,xt()):ae({quiet:!0})),_==="normalize_courts"&&ie({quiet:!0}),_==="backfill_law_articles"&&ye({quiet:!0})},Tn=$=>{let T=$.target.closest("[data-timeline-workflow]");T&&($.preventDefault(),Va(T.dataset.timelineWorkflow||"",{scroll:!0}))},En=$=>{$.detail?.route==="processing"&&Va($.detail.tab||"overview")};window.addEventListener("judgment:subnav",En);let Ea=$=>{let T=$.target.closest?.(".index-wf-stage[data-index-stage]");if(T&&o.contains(T)){let de=T.dataset.indexStage||"";de&&(T.open?fo.add(de):fo.delete(de));return}let X=$.target.closest?.(".workflow-wf-stage[data-workflow-wf-stage]");if(X&&o.contains(X)){let de=X.dataset.workflowWfStage||"";de&&(X.open?bo.add(de):bo.delete(de));return}let Se=$.target.closest?.(".processing-wf-stage[data-processing-stage]");if(!Se||!o.contains(Se))return;let Ae=Se.dataset.processingStage||"";Ae&&(Se.open?k.add(Ae):k.delete(Ae))};i.addEventListener("click",Ja),o.addEventListener("click",Tn),o.addEventListener("pointerover",ut),o.addEventListener("pointerout",Ye),o.addEventListener("pointerdown",U),o.addEventListener("toggle",Ea,!0),window.addEventListener("scroll",Be,{capture:!0,passive:!0});let Wa=a();Wa&&ca(Wa,{silent:!0});let Ka=ts({silent:!0,cached:!0,slim:!0});return dt(),await Ka,_!=="overview"&&Va(_),()=>{h=!0,window.removeEventListener("judgment:subnav",En),$e(),E&&(window.clearInterval(E),E=null),i.removeEventListener("click",Ja),o.removeEventListener("click",Tn),wt(),o.removeEventListener("pointerover",ut),o.removeEventListener("pointerout",Ye),o.removeEventListener("pointerdown",U),o.removeEventListener("toggle",Ea,!0),window.removeEventListener("scroll",Be,{capture:!0})}}var Bo={};ys(Bo,{render:()=>Zb});var Fa={none:"\u672A\u6A19\u8A18",requested:"\u5F85\u4EA4\u4ED8",batched:"\u5DF2\u5EFA\u7ACB\u6279\u6B21",delivered:"\u5DF2\u4EA4\u4ED8",verifying:"\u5F85\u9A57\u6536",accepted:"\u9A57\u6536\u901A\u904E",rejected:"\u9A57\u6536\u9000\u56DE"},Bf={draft:"\u8349\u7A3F",delivered:"\u5DF2\u4EA4\u4ED8",in_progress:"\u8655\u7406\u4E2D",verifying:"\u5F85\u9A57\u6536",accepted:"\u9A57\u6536\u901A\u904E",partially_accepted:"\u90E8\u5206\u901A\u904E",rejected:"\u5DF2\u9000\u56DE",cancelled:"\u5DF2\u53D6\u6D88"},Ff={unknown:"\u5C1A\u672A\u5206\u985E",answer_wrong:"\u7B54\u6848\u5167\u5BB9\u932F\u8AA4",missing_citation:"\u6F0F\u5F15\u7528",wrong_citation:"\u5F15\u7528\u932F\u8AA4",wrong_refusal:"\u904E\u5EA6\uFF0F\u4E0D\u7576\u62D2\u7B54",retrieval_miss:"\u6AA2\u7D22\u672A\u547D\u4E2D",reranker_order:"Reranker \u6392\u5E8F\u4E0D\u7576",context_gap:"Context \u7D44\u88DD\u907A\u6F0F",generation:"\u751F\u6210\u504F\u96E2\u8B49\u64DA",data_quality:"\u8CC7\u6599\u54C1\u8CEA\uFF0F\u7248\u672C",other:"\u5176\u4ED6"},Hf={engine:"\u5F15\u64CE\u901A\u7528\u4FEE\u6B63",case:"\u500B\u6848\u8CC7\u6599\u4FEE\u6B63",data:"\u8CC7\u6599\u54C1\u8CEA\u4FEE\u6B63"};function qo(e){return`<span class="badge ${e==="accepted"?"badge-ok":e==="rejected"?"badge-danger":e==="verifying"||e==="delivered"?"badge-warn":"badge-neutral"}">${r(Fa[e]||e||"\u2014")}</span>`}function Ao(e){return`<span class="badge ${e==="accepted"?"badge-ok":e==="rejected"?"badge-danger":e==="partially_accepted"||e==="verifying"?"badge-warn":"badge-neutral"}">${r(Bf[e]||e||"\u2014")}</span>`}function Lo(e,t=110){let s=String(e||"").trim();return s?s.length>t?`${s.slice(0,t-1)}\u2026`:s:"\uFF08\u6C92\u6709\u554F\u984C\u6587\u5B57\uFF09"}function _n(e,t){return t?`<section class="opencode-tip-section">
    <strong>${r(e)}</strong>
    <div>${t}</div>
  </section>`:""}function zf(e){let t=(e.reasons||[]).map(i=>`<span class="badge badge-neutral">${r(i)}</span>`).join(" "),s=(e.required_sources||[]).length?`<ul>${e.required_sources.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"",a=(e.forbidden_sources||[]).length?`<ul>${e.forbidden_sources.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"",n=(e.acceptance_criteria||[]).length?`<ul>${e.acceptance_criteria.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"";return`<div class="opencode-tip-head">
      <strong>${r(Lo(e.question,160))}</strong>
      <span>${r(_e(e.created_at))} \xB7 #${e.id}</span>
    </div>
    <div class="opencode-tip-badges">
      ${qo(e.opencode_state)}
      <span class="badge badge-warn">${r(e.severity||"\u2014")}</span>
      ${t}
    </div>
    ${_n("\u539F\u59CB\u56DE\u7B54",`<pre>${r(e.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</pre>`)}
    ${_n("\u610F\u898B\u5167\u5BB9",r(e.comment||"\u2014"))}
    ${_n("\u4FEE\u6B63\u898F\u683C",`<div>${r(Ff[e.correction_type]||e.correction_type||"\u5C1A\u672A\u5206\u985E")} \xB7 ${r(Hf[e.correction_scope]||e.correction_scope||"\u2014")}</div>
       <p>${r(e.expected_behavior||"\u5C1A\u672A\u586B\u5BEB expected_behavior")}</p>
       ${s?`<div><em>\u5FC5\u8981\u4F86\u6E90</em>${s}</div>`:""}
       ${a?`<div><em>\u7981\u6B62\u4F86\u6E90</em>${a}</div>`:""}
       ${n?`<div><em>\u9A57\u6536\u6A19\u6E96</em>${n}</div>`:""}
       ${e.root_cause_hypothesis?`<p><em>\u6839\u56E0\u5047\u8A2D</em>\uFF1A${r(e.root_cause_hypothesis)}</p>`:""}
       ${e.correct_answer?`<p><em>\u6B63\u78BA\u7B54\u6848\uFF08\u50C5\u9A57\u6536\u53C3\u8003\uFF09</em>\uFF1A${r(e.correct_answer)}</p>`:""}`)}
    ${_n("\u5224\u5B9A",`<div>root cause\uFF1A${r(e.root_cause_stage||"\u2014")}</div>
       <div>answer verdict\uFF1A${r(e.answer_verdict||"\u2014")}</div>
       <div>\u9810\u671F\u6A21\u5F0F\uFF1A${r(e.expected_answer_mode||"\u2014")} \xB7 \u62D2\u7B54\uFF1A${r(e.expected_refusal||"\u2014")}</div>`)}
    ${e.blockers?.length?_n("\u5C1A\u672A\u7B26\u5408\u4EA4\u4ED8\u689D\u4EF6",`<ul>${e.blockers.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`):""}`}function Uf(e){let t=null,s=0,a=null,n=new Map,i=()=>(t?.isConnected||(t=document.createElement("div"),t.className="opencode-tip",t.setAttribute("role","tooltip"),t.hidden=!0,document.body.appendChild(t)),t),o=()=>{s&&(window.clearTimeout(s),s=0),a=null,t&&!t.hidden&&(t.hidden=!0)},c=h=>{if(!t||t.hidden)return;let b=h.getBoundingClientRect(),p=t.getBoundingClientRect(),m=9,y=8,_=b.left+b.width-p.width;_=Math.max(y,Math.min(_,window.innerWidth-p.width-y));let L=b.bottom+m;L+p.height>window.innerHeight-y&&(L=b.top-p.height-m),L=Math.max(y,Math.min(L,window.innerHeight-p.height-y)),t.style.left=`${Math.round(_)}px`,t.style.top=`${Math.round(L)}px`},l=h=>{s=0;let b=n.get(h.dataset.opencodeId);if(!b||!h.isConnected)return;let p=i();p.innerHTML=zf(b),p.hidden=!1,c(h)},u=h=>{let b=h.target.closest?.("[data-opencode-id]");if(!b){a&&!a.contains(h.target)&&o();return}b!==a&&(o(),a=b,s=window.setTimeout(()=>l(b),100))},v=h=>{if(!a)return;let b=h.relatedTarget;b instanceof Node&&a.contains(b)||o()};return e.addEventListener("pointerover",u),e.addEventListener("pointerout",v),e.addEventListener("focusin",h=>{let b=h.target.closest?.("[data-opencode-id]");b&&l(b)}),e.addEventListener("focusout",o),window.addEventListener("scroll",o,{capture:!0,passive:!0}),window.addEventListener("resize",o),{setItems(h){n=new Map(h.map(b=>[String(b.id),b]))},hide:o,destroy(){o(),t?.isConnected&&t.remove(),t=null,n=new Map}}}async function Cr(e,t){let s=await H.ragOpencodeHandoffDownload(e),a=URL.createObjectURL(s),n=document.createElement("a");n.href=a,n.download=`${t||`opencode-batch-${e}`}.zip`,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(a),2e3)}function Nd(e,{onStats:t=null,onOpenAcceptance:s=null}={}){let a=null,n=null,i=new Set,o=!1,c=null,l=!1,u=()=>{if(o)return;let p=Array.isArray(a?.items)?a.items:[],m=p.filter(_=>_.ready),y=Array.isArray(n?.batches)?n.batches:[];c&&c.setItems(p),e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE HANDOFF</div>
          <div class="report-title">Opencode \u6279\u6B21\u66F4\u65B0</div>
          <div class="report-sub">\u5C07\u4EBA\u5DE5\u6279\u6CE8\u8F49\u6210\u53EF\u9A57\u8B49\u7684\u5DE5\u7A0B\u9700\u6C42\uFF1B\u4EA4\u4ED8\u6A94\u4E0D\u542B\u539F\u59CB\u7559\u8A00\u8207 correct_answer\uFF0COpenCode \u5FC5\u9808\u5148\u8A3A\u65B7\u6839\u56E0\uFF0C\u518D\u4FEE\u6B63\u901A\u7528\u6A5F\u5236\u3002P0 \u5EFA\u8B70\u5148\u9078 3\u20135 \u984C\u3001\u6DB5\u84CB\u4E0D\u540C root cause\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh">${g("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      <div class="opencode-summary-strip">
        <span class="badge badge-neutral">\u5F85\u4EA4\u4ED8 ${d(p.length)} \u7B46</span>
        <span class="badge badge-ok">\u53EF\u4EA4\u4ED8 ${d(m.length)} \u7B46</span>
        <span class="badge badge-warn">\u9078\u53D6 ${d(i.size)} \u7B46</span>
      </div>
      <div class="opencode-toolbar">
        <label class="opencode-select-all">
          <input type="checkbox" data-opencode-select-all ${m.length&&i.size===m.length?"checked":""} />
          <span>\u5168\u9078\u53EF\u4EA4\u4ED8</span>
        </label>
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="create-batch" ${i.size?"":"disabled"}>
          ${g("send",13)}<span>\u6279\u6B21\u4EA4\u4ED8 OpenCode \u8655\u7406${i.size?`\uFF08${i.size}\uFF09`:""}</span>
        </button>
      </div>
      ${p.length?`<div class="opencode-queue-list">${p.map(_=>{let L=i.has(_.id);return`<div class="opencode-queue-item${_.ready?"":" is-blocked"}${L?" is-selected":""}" data-opencode-id="${_.id}" tabindex="0">
                  <label class="opencode-queue-check" title="${_.ready?"\u9078\u53D6":"\u5C1A\u672A\u7B26\u5408\u4EA4\u4ED8\u689D\u4EF6"}">
                    <input type="checkbox" data-opencode-select="${_.id}" ${L?"checked":""} ${_.ready?"":"disabled"} />
                  </label>
                  <span class="opencode-queue-time">${r(_e(_.created_at))}</span>
                  <span class="opencode-queue-question">${r(Lo(_.question))}</span>
                  <span class="opencode-queue-meta">
                    ${qo(_.opencode_state)}
                    <span class="badge badge-warn">${r(_.severity||"\u2014")}</span>
                    ${(_.reasons||[]).slice(0,2).map(M=>`<span class="badge badge-neutral">${r(M)}</span>`).join("")}
                    ${_.ready?"":`<span class="badge badge-danger">${r(_.blockers?.[0]||"\u672A\u5C31\u7DD2")}</span>`}
                  </span>
                </div>`}).join("")}</div>`:'<div class="opencode-empty">\u76EE\u524D\u6C92\u6709\u88AB\u6A19\u8A18\u300C\u4EA4\u7531 OpenCode \u8655\u7406\u300D\u7684\u56DE\u994B\u3002</div>'}
      <div class="opencode-batches-block">
        <div class="report-section-title">\u6700\u8FD1\u6279\u6B21</div>
        ${y.length?`<div class="opencode-batch-list">${y.map(_=>`<div class="opencode-batch-row">
                    <span class="opencode-batch-code mono">${r(_.batch_code)}</span>
                    ${Ao(_.status)}
                    <span>${d(_.item_count)} \u984C</span>
                    <span class="muted">${r(_e(_.created_at))}</span>
                    <span class="opencode-batch-actions">
                      ${_.status==="draft"?`<button class="btn btn-primary btn-sm" type="button" data-opencode-action="deliver" data-batch-id="${_.id}" data-batch-code="${r(_.batch_code)}">${g("send",13)}<span>\u4EA4\u4ED8</span></button>`:`<button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download" data-batch-id="${_.id}" data-batch-code="${r(_.batch_code)}">${g("download",13)}<span>\u4E0B\u8F09 ZIP</span></button>`}
                      <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="acceptance" data-batch-id="${_.id}">\u9A57\u6536</button>
                    </span>
                  </div>`).join("")}</div>`:'<div class="opencode-empty">\u5C1A\u672A\u5EFA\u7ACB\u6279\u6B21\u3002</div>'}
      </div>
    </div>`},v=async()=>{if(!(l||o)){l=!0;try{let[p,m]=await Promise.all([H.ragOpencodeQueue({limit:100}),H.ragOpencodeBatches({limit:10})]);if(o)return;a=p,n=m;let y=new Set((p.items||[]).filter(_=>_.ready).map(_=>_.id));i=new Set([...i].filter(_=>y.has(_))),u(),t?.()}catch(p){if(o)return;e.innerHTML=`<div class="report-card">${Fe({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 OpenCode \u5F85\u4EA4\u4ED8\u6E05\u55AE",text:r(p.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</div>`}finally{l=!1}}},h=async()=>{if(!i.size)return;let p=[...i];if(!window.confirm(`\u78BA\u5B9A\u5C07 ${p.length} \u7B46\u56DE\u994B\u5EFA\u7ACB OpenCode \u6279\u6B21\u4E26\u8F38\u51FA handoff\uFF1F`))return;let m=e.querySelector('[data-opencode-action="create-batch"]');qe(m,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let y=await H.ragOpencodeBatchCreate({feedback_ids:p,title:"",summary:""}),_=await H.ragOpencodeBatchDeliver(y.id);await Cr(y.id,y.batch_code),i=new Set,q(`\u5DF2\u4EA4\u4ED8\u6279\u6B21 ${y.batch_code}\uFF0Chandoff ZIP \u5DF2\u4E0B\u8F09\u3002`,"ok",6e3),await v(),s?.(_.id)}catch(y){q(y.message||"\u5EFA\u7ACB OpenCode \u6279\u6B21\u5931\u6557\u3002","danger")}finally{o||qe(m,!1)}};return e.addEventListener("click",p=>{let m=p.target.closest("[data-opencode-action]");if(m){let L=m.dataset.opencodeAction;L==="refresh"&&v(),L==="create-batch"&&h(),L==="download"&&Cr(Number(m.dataset.batchId),m.dataset.batchCode).catch(M=>q(M.message||"\u4E0B\u8F09 handoff \u5931\u6557\u3002","danger")),L==="deliver"&&(async()=>{let M=Number(m.dataset.batchId);qe(m,!0,"\u4EA4\u4ED8\u4E2D\u2026");try{let w=await H.ragOpencodeBatchDeliver(M);await Cr(M,w.batch_code),q(`\u5DF2\u4EA4\u4ED8\u6279\u6B21 ${w.batch_code}\u3002`,"ok",5e3),await v()}catch(w){q(w.message||"\u4EA4\u4ED8\u6279\u6B21\u5931\u6557\u3002","danger")}finally{o||qe(m,!1)}})(),L==="acceptance"&&s?.(Number(m.dataset.batchId));return}let y=p.target.closest("[data-opencode-select]");if(y){let L=Number(y.dataset.opencodeSelect);y.checked?i.add(L):i.delete(L),y.closest(".opencode-queue-item")?.classList.toggle("is-selected",y.checked);let w=e.querySelector('[data-opencode-action="create-batch"]');w&&(w.disabled=i.size===0,w.querySelector("span").textContent=`\u6279\u6B21\u4EA4\u4ED8 OpenCode \u8655\u7406${i.size?`\uFF08${i.size}\uFF09`:""}`);return}if(p.target.closest("[data-opencode-select-all]")){let M=(Array.isArray(a?.items)?a.items:[]).filter(D=>D.ready).map(D=>D.id);i=M.length>0&&M.every(D=>i.has(D))?new Set:new Set(M),u();return}let _=p.target.closest(".opencode-queue-item");if(_&&!p.target.closest("input, button, label")){let L=Number(_.dataset.opencodeId);if(!(a?.items||[]).find(w=>w.id===L)?.ready)return;i.has(L)?i.delete(L):i.add(L),u()}}),{show:()=>{c=c||Uf(e),a&&u(),v()},refresh:v,dispose(){o=!0,c?.destroy(),c=null}}}function Cd(e,{onStats:t=null,initialBatchId:s=null}={}){let a=null,n=null,i=!1,o=!1,c=s,l=()=>String(e.querySelector("[data-opencode-review-comment]")?.value||"").trim(),u=()=>{let w=Array.isArray(a?.batches)?a.batches:[];e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE ACCEPTANCE</div>
          <div class="report-title">Opencode \u5DE5\u4F5C\u9A57\u6536</div>
          <div class="report-sub">P0 \u63D0\u4F9B\u539F\u984C\u91CD\u8DD1\u8207\u4EBA\u5DE5\u9A57\u6536\uFF1BL2 \u540C\u985E\u984C\u8207 L3 Regression Benchmark \u6703\u5728 P1 \u63A5\u4E0A\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh-acceptance">${g("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      ${w.length?`<div class="opencode-batch-list">${w.map(D=>`<button class="opencode-batch-card" type="button" data-opencode-batch-open="${D.id}">
                  <span class="opencode-batch-card-head">
                    <strong class="mono">${r(D.batch_code)}</strong>
                    ${Ao(D.status)}
                  </span>
                  <span class="opencode-batch-card-meta">
                    <span>${d(D.item_count)} \u984C</span>
                    <span>\u4EA4\u4ED8 ${r(_e(D.delivered_at||D.created_at))}</span>
                    <span>\u901A\u904E ${d(D.accepted_count)} \xB7 \u9000\u56DE ${d(D.rejected_count)}</span>
                  </span>
                  <span class="opencode-batch-card-env mono">env ${r((D.environment_fingerprint||"").slice(0,12)||"\u2014")}</span>
                </button>`).join("")}</div>`:'<div class="opencode-empty">\u5C1A\u672A\u5EFA\u7ACB\u6279\u6B21\u3002</div>'}
    </div>`},v=()=>{if(!n)return;let w=Array.isArray(n.items)?n.items:[];e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <button class="btn btn-secondary btn-sm opencode-back" type="button" data-opencode-action="back">\u2190 \u8FD4\u56DE\u6279\u6B21\u5217\u8868</button>
          <div class="report-kicker">OPENCODE BATCH</div>
          <div class="report-title mono">${r(n.batch_code)}</div>
          <div class="report-sub">${Ao(n.status)} \u74B0\u5883\u6307\u7D0B <span class="mono">${r(n.environment_fingerprint||"\u2014")}</span> \xB7 \u4EA4\u4ED8 ${r(_e(n.delivered_at||n.created_at))}</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download-current">${g("download",13)}<span>\u4E0B\u8F09 ZIP</span></button>
      </div>
      <div class="opencode-batch-toolbar">
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="rerun" ${o?"disabled":""}>${g("refresh",13)}<span>\u91CD\u65B0\u9A57\u8B49\uFF08\u6700\u591A 5 \u984C\uFF09</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="accept-batch" ${w.some(D=>D.acceptance_status==="pending")?"":"disabled"}>${g("check",13)}<span>\u5168\u90E8\u9A57\u6536\u901A\u904E</span></button>
        <span class="badge badge-neutral">\u901A\u904E ${d(n.accepted_count)}</span>
        <span class="badge badge-danger">\u9000\u56DE ${d(n.rejected_count)}</span>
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
        ${w.map(D=>{let Q=Array.isArray(D.verification_runs)?D.verification_runs:[],N=Q.length?Q[Q.length-1]:null,ne=N?.diff||{},ce=N?.current?.answer||D.baseline?.answer||"";return`<section class="opencode-acceptance-item">
              <header>
                <div>
                  <strong>${r(Lo(D.question,140))}</strong>
                  <div class="opencode-acceptance-meta">
                    <span class="mono">#${D.feedback_id}</span>
                    ${qo(D.state)}
                    <span class="badge badge-neutral">${r(D.correction?.correction_type||"\u2014")}</span>
                    <span class="badge badge-neutral">\u9A57\u6536 ${r(D.acceptance_status||"pending")}</span>
                    ${Q.length?`<span class="badge badge-info">\u91CD\u8DD1 ${Q.length} \u6B21</span>`:""}
                  </div>
                </div>
                <div class="opencode-item-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-opencode-action="accept-item" data-item-id="${D.id}">\u9A57\u6536\u901A\u904E</button>
                  <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="reject-item" data-item-id="${D.id}">\u9000\u56DE</button>
                </div>
              </header>
              <div class="opencode-compare-grid">
                <div>
                  <span class="opencode-compare-label">Before\uFF08\u539F\u59CB\u56DE\u7B54\uFF09</span>
                  <pre>${r(D.baseline?.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\uFF09")}</pre>
                </div>
                <div>
                  <span class="opencode-compare-label">After\uFF08\u6700\u8FD1\u91CD\u8DD1\uFF09</span>
                  <pre>${r(N?ce||"\uFF08\u6C92\u6709\u56DE\u7B54\uFF09":"\u5C1A\u672A\u91CD\u65B0\u9A57\u8B49")}</pre>
                </div>
              </div>
              ${N?`<div class="opencode-diff-row">
                      <span class="badge ${ne.answer_changed?"badge-warn":"badge-neutral"}">\u56DE\u7B54${ne.answer_changed?"\u5DF2\u8B8A\u66F4":"\u672A\u8B8A\u66F4"}</span>
                      <span class="badge badge-neutral">\u5F15\u7528 +${(ne.citations_added||[]).length} / -${(ne.citations_removed||[]).length}</span>
                      <span class="badge badge-neutral">\u6CD5\u898F +${(ne.laws_added||[]).length} / -${(ne.laws_removed||[]).length}</span>
                      <span class="badge badge-neutral">${r(N.current?.answer_source||"\u2014")}</span>
                      <span class="badge badge-neutral">${r(N.current?.retrieval_mode||"\u2014")}</span>
                    </div>`:""}
              <div class="opencode-spec-grid">
                <div><span class="muted">expected_behavior</span><p>${r(D.expected_behavior||"\u2014")}</p></div>
                <div><span class="muted">\u9A57\u6536\u6A19\u6E96</span><p>${r((D.correction?.acceptance_criteria||[]).join("\uFF1B")||"\u2014")}</p></div>
                <div><span class="muted">\u6B63\u78BA\u7B54\u6848\uFF08\u50C5\u9A57\u6536\uFF09</span><p>${r(D.feedback?.correct_answer||"\u2014")}</p></div>
              </div>
              <div class="opencode-item-edit">
                <label>OpenCode \u6839\u56E0\u5206\u6790
                  <textarea class="input" rows="2" data-opencode-root-cause="${D.id}">${r(D.opencode_root_cause||"")}</textarea>
                </label>
                <label>Changed files\uFF08\u6BCF\u884C\u4E00\u7B46\uFF09
                  <textarea class="input" rows="2" data-opencode-changed-files="${D.id}">${r((D.changed_files||[]).join(`
`))}</textarea>
                </label>
                <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="save-item" data-item-id="${D.id}">\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A</button>
              </div>
            </section>`}).join("")}
      </div>
    </div>`},h=async()=>{if(!(i||o))try{if(a=await H.ragOpencodeBatches({limit:30}),i)return;if(c){let w=c;c=null,await b(w);return}n?v():u(),t?.()}catch(w){if(i)return;e.innerHTML=`<div class="report-card">${Fe({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 OpenCode \u6279\u6B21",text:r(w.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</div>`}},b=async w=>{try{if(n=await H.ragOpencodeBatchDetail(w),i)return;v(),t?.()}catch(D){q(D.message||"\u7121\u6CD5\u8B80\u53D6\u6279\u6B21\u660E\u7D30\u3002","danger")}},p=async()=>{if(!n||o)return;o=!0;let w=e.querySelector('[data-opencode-action="rerun"]');qe(w,!0,"\u91CD\u8DD1\u4E2D\u2026");try{n=(await H.ragOpencodeBatchRerun(n.id,5)).batch,v(),q("\u5DF2\u5B8C\u6210\u6279\u6B21\u91CD\u65B0\u9A57\u8B49\uFF0C\u8ACB\u4EBA\u5DE5\u6AA2\u8996 before/after\u3002","ok",5200),t?.()}catch(D){q(D.message||"\u6279\u6B21\u91CD\u65B0\u9A57\u8B49\u5931\u6557\u3002","danger")}finally{o=!1,i||qe(w,!1)}},m=async()=>{if(!n)return;let w=String(e.querySelector("[data-opencode-prs]")?.value||"").split(`
`).map(D=>D.trim()).filter(Boolean).slice(0,20);try{n=await H.ragOpencodeBatchUpdate(n.id,{pr_urls:w,review_comment:l()}),v(),q("\u5DF2\u5132\u5B58\u6279\u6B21\u8CC7\u8A0A\u3002","ok",2600),t?.()}catch(D){q(D.message||"\u5132\u5B58\u6279\u6B21\u8CC7\u8A0A\u5931\u6557\u3002","danger")}},y=async w=>{if(!n)return;let D=String(e.querySelector(`[data-opencode-root-cause="${w}"]`)?.value||""),Q=String(e.querySelector(`[data-opencode-changed-files="${w}"]`)?.value||"").split(`
`).map(N=>N.trim()).filter(Boolean).slice(0,50);try{await H.ragOpencodeItemUpdate(n.id,w,{opencode_root_cause:D,changed_files:Q}),n=await H.ragOpencodeBatchDetail(n.id),v(),q("\u5DF2\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A\u3002","ok",2600)}catch(N){q(N.message||"\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A\u5931\u6557\u3002","danger")}},_=async(w,D)=>{if(n)try{n=D?await H.ragOpencodeItemAccept(n.id,w,{review_comment:l()}):await H.ragOpencodeItemReject(n.id,w,{review_comment:l()}),v(),q(D?"\u5DF2\u9A57\u6536\u901A\u904E\u3002":"\u5DF2\u9000\u56DE\u9805\u76EE\u3002","ok",3e3),t?.()}catch(Q){q(Q.message||"\u66F4\u65B0\u9A57\u6536\u72C0\u614B\u5931\u6557\u3002","danger")}},L=async()=>{if(n&&window.confirm("\u78BA\u5B9A\u5C07\u6B64\u6279\u6B21\u6240\u6709\u5F85\u9A57\u6536\u9805\u76EE\u6A19\u8A18\u70BA\u9A57\u6536\u901A\u904E\uFF1F"))try{n=await H.ragOpencodeBatchAccept(n.id,{review_comment:l()}),v(),q("\u6279\u6B21\u5DF2\u9A57\u6536\u901A\u904E\u3002","ok",3200),t?.()}catch(w){q(w.message||"\u6279\u6B21\u9A57\u6536\u5931\u6557\u3002","danger")}};return e.addEventListener("click",w=>{let D=w.target.closest("[data-opencode-action]");if(D){let N=D.dataset.opencodeAction;N==="refresh-acceptance"&&(n=null,h()),N==="back"&&(n=null,h()),N==="rerun"&&p(),N==="save-batch"&&m(),N==="save-item"&&y(Number(D.dataset.itemId)),N==="accept-item"&&_(Number(D.dataset.itemId),!0),N==="reject-item"&&_(Number(D.dataset.itemId),!1),N==="accept-batch"&&L(),N==="download-current"&&n&&Cr(n.id,n.batch_code).catch(ne=>q(ne.message||"\u4E0B\u8F09 handoff \u5931\u6557\u3002","danger"));return}let Q=w.target.closest("[data-opencode-batch-open]");Q&&b(Number(Q.dataset.opencodeBatchOpen))}),{show:()=>{if(n){v(),t?.();return}if(!a&&!c){h();return}if(c){let w=c;c=null,b(w);return}n?v():u(),t?.()},refresh:h,openBatch:b,dispose(){i=!0}}}var Gf={new:"warning",triaged:"info",planned:"preview",resolved:"success",dismissed:"neutral"},Rd={satisfied:"\u6EFF\u610F",unsatisfied:"\u610F\u898B"},Qf={off_topic:"\u7B54\u975E\u6240\u554F",supplement:"\u88DC\u5145\u4E8B\u9805",suggested_answer:"\u5EFA\u8B70\u65B0\u7B54\u6848",wrong_citation:"\u5F15\u7528\u6216\u689D\u865F\u6709\u8AA4",incomplete:"\u7B54\u6848\u4E0D\u5B8C\u6574",wrong_question:"\u4E0D\u662F\u6211\u554F\u7684",wrong_refusal:"\u4E0D\u8A72\u62D2\u7B54\u537B\u62D2\u7B54",slow_or_error:"\u56DE\u61C9\u592A\u6162\u6216\u51FA\u932F",not_helpful:"\u5167\u5BB9\u6C92\u6709\u5E6B\u52A9\u6216\u7121\u6CD5\u4F7F\u7528",tone_style:"\u98A8\u683C\u6216\u8A9E\u6C23",safety_legal:"\u5B89\u5168\u6216\u6CD5\u5F8B\u7591\u616E",other:"\u5176\u4ED6"};function Od(e){return Qf[e]||e||"\u2014"}var Jf={new:"\u5F85\u8655\u7406",triaged:"\u5DF2\u5206\u985E",planned:"\u5DF2\u6392\u5165",resolved:"\u5DF2\u89E3\u6C7A",dismissed:"\u4E0D\u8655\u7406"},Mo={low:"\u4F4E",medium:"\u4E2D",high:"\u9AD8"},To=[["unknown","\u5C1A\u672A\u5224\u5B9A"],["query_parse","\u554F\u984C\u89E3\u6790\uFF0F\u65E5\u671F\u689D\u4EF6"],["financial_scope","\u91D1\u878D\u7BC4\u570D\u5224\u65B7"],["law_retrieval","\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22"],["judgment_retrieval","\u5224\u6C7A\u6AA2\u7D22"],["reranker","Reranker \u6392\u5E8F"],["context_builder","Context \u7D44\u88DD"],["llm_generation","LLM \u751F\u6210"],["citation_audit","\u5F15\u7528\u9A57\u8B49"],["answer_routing","\u56DE\u7B54\u6A21\u5F0F\u8DEF\u7531"],["refusal_policy","\u62D2\u7B54\u653F\u7B56"],["data_quality","\u8CC7\u6599\u54C1\u8CEA\uFF0F\u7248\u672C"]];var Eo=[["pending","\u5F85\u6279\u6CE8","\u5C1A\u672A\u6C7A\u5B9A\u8655\u7406\u65B9\u5F0F"],["record","\u50C5\u8A18\u9304","\u5DF2\u770B\u904E\uFF0C\u66AB\u4E0D\u4EA4\u7D66 OpenCode"],["opencode","\u4EA4\u7531 OpenCode","\u9700\u8981\u4FEE\u6B63 RAG \u901A\u7528\u6A5F\u5236"],["data","\u8CC7\u6599\u554F\u984C","\u8CC7\u6599\u7F3A\u6F0F\uFF0F\u7248\u672C\uFF0C\u8D70\u8CC7\u6599\u4FEE\u6B63"],["dismiss","\u4E0D\u8655\u7406","\u95DC\u9589\u9019\u7B46\u56DE\u994B"]],Vf=[...Eo,["accepted","\u5DF2\u9A57\u6536","\u5DF2\u901A\u904E OpenCode \u5DE5\u4F5C\u9A57\u6536"]],jo=[["answer","\u7B54\u6848\u5167\u5BB9\u4E0D\u5C0D",{correction_type:"answer_wrong",root_cause_stage:"llm_generation",answer_verdict:"incorrect",correction_scope:"engine"}],["citation","\u5F15\u7528\u932F\u8AA4\u6216\u6F0F\u5F15\u7528",{correction_type:"wrong_citation",root_cause_stage:"citation_audit",answer_verdict:"partial",correction_scope:"engine"}],["retrieval","\u627E\u4E0D\u5230\u8A72\u627E\u7684\u8CC7\u6599",{correction_type:"retrieval_miss",root_cause_stage:"law_retrieval",answer_verdict:"incorrect",correction_scope:"engine"}],["refusal","\u62D2\u7B54\u5224\u65B7\u4E0D\u5C0D",{correction_type:"wrong_refusal",root_cause_stage:"refusal_policy",answer_verdict:"incorrect",correction_scope:"engine"}],["query","\u554F\u6CD5\u7406\u89E3\u932F\u8AA4",{correction_type:"other",root_cause_stage:"query_parse",answer_verdict:"incorrect",correction_scope:"engine"}],["data_quality","\u8CC7\u6599\u672C\u8EAB\u6709\u554F\u984C",{correction_type:"data_quality",root_cause_stage:"data_quality",answer_verdict:"incorrect",correction_scope:"data"}]];function Dd(e){return String(e?.problem_type||"")}function No(e){return String(e?.disposition||"pending")}function Bd(e){return e==="accepted"?"\u5DF2\u9A57\u6536":Eo.find(([t])=>t===e)?.[1]||e}function Wf(e){return jo.find(([t])=>t===e)?.[1]||"\u5C1A\u672A\u5206\u985E"}function Kf(e){return jo.find(([t])=>t===e)?.[2]||{correction_type:"unknown",root_cause_stage:"unknown",answer_verdict:"unknown",correction_scope:"engine"}}var Yf=[["unknown","\u5C1A\u672A\u6307\u5B9A"],["law_first","\u6CD5\u898F\u512A\u5148"],["list","\u5224\u6C7A\u5217\u8868"],["structured","\u7D50\u69CB\u5316\u56DE\u7B54"],["semantic","\u4E00\u822C\u8A9E\u610F\u554F\u7B54"],["refusal","\u61C9\u62D2\u7B54"]],Xf=[["unspecified","\u672A\u6307\u5B9A"],["should_answer","\u61C9\u8A72\u56DE\u7B54"],["should_refuse","\u61C9\u8A72\u62D2\u7B54"]],Rr={open:"\u5F85\u8655\u7406",triaged:"\u5DF2\u5206\u985E",planned:"\u5DF2\u6392\u5165",resolved:"\u5DF2\u89E3\u6C7A",dismissed:"\u4E0D\u8655\u7406"},Zf=[["","\u672A\u6A19\u8A3B"],["supports","\u652F\u6301\u7B54\u6848"],["irrelevant","\u8207\u7B54\u6848\u7121\u95DC"],["wrong","\u5167\u5BB9\u6216\u689D\u865F\u932F\u8AA4"],["unsure","\u4E0D\u78BA\u5B9A"]];function Id(e,t){return String(e[t]||"")}function Ir(e,t=96){let s=String(e||"").replace(/\s+/g," ").trim();return s?s.length>t?`${s.slice(0,t)}\u2026`:s:"\uFF08\u6C92\u6709\u53EF\u91CD\u73FE\u7684\u554F\u984C\uFF09"}function eb(e){let t=(e?.by_reason||[]).find(s=>s.code==="suggested_answer")?.count||0;return`<div class="metric-grid quality-coverage-grid rag-feedback-metrics">
    <div class="metric-card"><div class="metric-label">\u56DE\u994B\u7E3D\u6578</div><div class="metric-value">${d(e?.total||0)}</div><div class="metric-desc">\u542B\u820A\u7248\u6EFF\u610F\u8207\u65B0\u7248\u610F\u898B</div></div>
    <div class="metric-card"><div class="metric-label">\u610F\u898B\u56DE\u994B</div><div class="metric-value">${d(e?.unsatisfied||0)}</div><div class="metric-desc">\u4E3B\u8981\u6539\u5584\u4F86\u6E90</div></div>
    <div class="metric-card"><div class="metric-label">\u542B\u5EFA\u8B70\u65B0\u7B54\u6848</div><div class="metric-value">${d(t)}</div><div class="metric-desc">\u53EF\u76F4\u63A5\u8F49\u984C\u5EAB draft</div></div>
    <div class="metric-card"><div class="metric-label">\u5F85\u8655\u7406</div><div class="metric-value">${d(e?.new||0)}</div><div class="metric-desc">\u72C0\u614B\u70BA\u5F85\u8655\u7406</div></div>
    <div class="metric-card"><div class="metric-label">\u53EF\u884C\u52D5</div><div class="metric-value">${d(e?.actionable||0)}</div><div class="metric-desc">\u5DF2\u6A19\u8A18\u53EF\u8F49 regression</div></div>
    <div class="metric-card"><div class="metric-label">\u554F\u984C\u7FA4\u7D44</div><div class="metric-value">${d(e?.open_issues||0)}</div><div class="metric-desc">\u672A\u7D50\u6848 Issue</div></div>
  </div>
  ${tb(e)}`}function tb(e){let t=Array.isArray(e?.by_root_cause)?e.by_root_cause:[];if(!t.length)return"";let s=Math.max(...t.map(a=>Number(a.count)||0),1);return`<div class="rag-feedback-attribution-stats">
    <div class="report-section-title">\u932F\u8AA4\u968E\u6BB5\u5206\u5E03</div>
    ${t.map(a=>{let n=Number(a.count)||0,i=Math.max(2,n/s*100);return`<div class="rag-feedback-attribution-row">
          <span>${r(a.label||a.code)}</span>
          <span class="rag-feedback-attribution-track"><i style="width:${i}%"></i></span>
          <strong>${d(n)}</strong>
        </div>`}).join("")}
  </div>`}function Fd(e,t){let s=e.find(([a])=>a===t);return s?s[1]:t||"\u2014"}function sb(e,t){let s=Array.isArray(e)?e:[],a=String(t?.issue_id||"");return`<div class="rag-feedback-issues-head">
      <div>
        <div class="report-section-title">\u554F\u984C\u7FA4\u7D44\uFF08Issue\uFF09</div>
        <p class="rag-feedback-issues-note">\u628A\u76F8\u540C root cause \u7684\u56DE\u994B\u9023\u5230\u540C\u4E00\u500B\u7FA4\u7D44\uFF1B\u9EDE\u9078\u7FA4\u7D44\u53EF\u7BE9\u9078\u56DE\u994B\u3002</p>
      </div>
      <span class="badge badge-neutral badge-mono">${d(s.length)} \u7D44</span>
    </div>
    ${s.length?`<div class="rag-feedback-issues">${s.map(n=>`<button type="button" class="rag-feedback-issue${a===String(n.id)?" is-active":""}"
              data-feedback-issue-id="${n.id}">
              <span class="rag-feedback-issue-main">
                <strong>${r(n.title)}</strong>
                <small>${r(Fd(To,n.root_cause_stage))} \xB7 ${r(Rr[n.status]||n.status)}</small>
              </span>
              <span class="rag-feedback-issue-meta">
                <span class="badge badge-neutral">${d(n.feedback_count||0)} \u7B46</span>
                ${n.linked_pr_url?`<a href="${Xt(n.linked_pr_url)}" target="_blank" rel="noopener noreferrer">PR</a>`:""}
              </span>
            </button>`).join("")}</div>`:'<p class="cell-empty">\u5C1A\u672A\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44\u3002</p>'}`}function ab(e,t){let s=e?.reason_options||[],a=e?.status_options||[],n=e?.severity_options||[];return`<form class="rag-feedback-filter" data-feedback-filter>
    <input type="hidden" name="issue_id" value="${r(Id(t,"issue_id"))}" />
    <label>\u8655\u7406\u65B9\u5F0F
      <select name="disposition" class="input">
        <option value="">\u5168\u90E8</option>
        ${Vf.map(([i,o])=>`<option value="${i}" ${t.disposition===i?"selected":""}>${r(o)}</option>`).join("")}
      </select>
    </label>
    <label class="rag-feedback-filter-wide">\u95DC\u9375\u5B57
      <input class="input" type="search" name="keyword" maxlength="120" value="${r(Id(t,"keyword"))}" placeholder="\u554F\u984C\u3001\u7559\u8A00\u3001request_id" />
    </label>
    <label class="rag-feedback-filter-check">
      <input type="checkbox" name="actionable" ${t.actionable?"checked":""} />
      <span>\u53EA\u770B\u53EF\u884C\u52D5</span>
    </label>
    <div class="rag-feedback-filter-actions">
      <button class="btn btn-secondary btn-sm" type="submit">\u5957\u7528\u7BE9\u9078</button>
      <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="reset">\u6E05\u9664</button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="export">${g("download",13)}<span>\u532F\u51FA\u4EE3\u7406 JSONL</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="evaluate">${g("refresh",13)}<span>\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="experiment">${g("sliders",13)}<span>A/B \u53C3\u6578\u5BE6\u9A57</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="report">${g("activity",13)}<span>\u54C1\u8CEA\u9031\u5831</span></button>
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
            ${a.map(i=>`<option value="${r(i.code)}" ${t.status===i.code?"selected":""}>${r(i.label)}</option>`).join("")}
          </select>
        </label>
        <label>\u539F\u56E0
          <select name="reason" class="input">
            <option value="">\u5168\u90E8</option>
            ${s.map(i=>`<option value="${r(i.code)}" ${t.reason===i.code?"selected":""}>${r(i.label)}</option>`).join("")}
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
            ${To.map(([i,o])=>`<option value="${i}" ${t.root_cause_stage===i?"selected":""}>${r(o)}</option>`).join("")}
          </select>
        </label>
      </div>
    </details>
  </form>`}function nb(e,t){let s=e?.items||[];return s.length?`<div class="table-wrap">
    <table class="data-table is-compact rag-feedback-table">
      <thead><tr>
        <th>\u6642\u9593</th><th>\u610F\u898B\u9078\u9805</th><th>\u554F\u984C\u6458\u8981</th><th>\u554F\u984C\u985E\u578B</th>
        <th>\u8655\u7406\u65B9\u5F0F</th><th>OpenCode</th><th>\u56B4\u91CD\u5EA6</th>
      </tr></thead>
      <tbody>
        ${s.map(a=>{let n=No(a),i=n==="opencode"?"warning":n==="data"?"info":n==="dismiss"?"neutral":n==="record"?"success":"neutral";return`<tr data-feedback-id="${a.id}" class="${Number(t)===Number(a.id)?"is-selected":""}">
              <td class="mono">${r(_e(a.created_at))}</td>
              <td>${(a.reasons||[]).map(o=>`<span class="badge badge-neutral">${r(Od(o))}</span>`).join(" ")||'<span class="cell-empty">\u2014</span>'}</td>
              <td class="rag-feedback-question-cell">${r(Ir(a.question))}</td>
              <td>${r(Wf(Dd(a)))}</td>
              <td>${De(i,Bd(n))}</td>
              <td>${De(a.opencode_state==="accepted"?"success":a.opencode_state==="rejected"?"failed":["delivered","verifying"].includes(a.opencode_state)?"warning":"neutral",Fa[a.opencode_state]||a.opencode_state||"\u672A\u6A19\u8A18")}</td>
              <td>${r(Mo[a.severity]||a.severity||"\u2014")}</td>
            </tr>`}).join("")}
      </tbody>
    </table>
  </div>
  <div class="rag-feedback-pager">
    <span>\u7B2C ${d(e.page||1)} / ${d(e.pages||1)} \u9801\uFF0C\u5171 ${d(e.total||0)} \u7B46</span>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="prev" ${Number(e.page||1)<=1?"disabled":""}>\u4E0A\u4E00\u9801</button>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="next" ${Number(e.page||1)>=Number(e.pages||1)?"disabled":""}>\u4E0B\u4E00\u9801</button>
  </div>`:pt({iconName:"message",title:"\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u4F7F\u7528\u8005\u56DE\u994B",text:"RAG \u56DE\u7B54\u4E0B\u65B9\u7684\u300C\u610F\u898B\u56DE\u994B\u300D\u9001\u51FA\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u51FA\u73FE\u53EF\u91CD\u73FE\u7684\u5FEB\u7167\u3002"})}function rb(e){let t=String(e?.jid||"").trim();return t?`jid:${t}`:`law:${String(e?.law_name||"").trim()}:${String(e?.article_no||"").trim()}`}function Pd(e,t){let s=rb(e),a=String(t?.[s]||"");return`<label class="rag-feedback-citation-verdict">\u4F86\u6E90\u5224\u5B9A
    <select class="input" data-citation-verdict data-citation-key="${r(s)}">
      ${Zf.map(([n,i])=>`<option value="${r(n)}" ${a===n?"selected":""}>${r(i)}</option>`).join("")}
    </select>
  </label>`}function ib(e,t){let s=Array.isArray(e?.citations)&&e.citations.length?e.citations:Array.isArray(e?.judgments)?e.judgments:[],a=Array.isArray(e?.law_sources)?e.law_sources:[],n=t?.citation_verdicts||{};return`<div class="rag-feedback-replay-grid">
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">\u5224\u6C7A\u5F15\u7528 ${s.length} \u7B46</div>
      ${s.length?s.map(i=>`<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${r(i.title||i.jid||"\u5224\u6C7A")}</strong>
                  <span class="mono">${r(i.jid||"")}</span>
                </div>
                <div class="rag-feedback-citation-meta">${r([i.court,i.jdate].filter(Boolean).join(" \xB7 "))}</div>
                ${i.snippet?`<p>${r(i.snippet)}</p>`:""}
                ${Pd(i,n)}
              </article>`).join(""):'<p class="cell-empty">\u6C92\u6709\u5224\u6C7A\u5F15\u7528\u3002</p>'}
    </section>
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">\u6CD5\u898F\u4F86\u6E90 ${a.length} \u7B46</div>
      ${a.length?a.map(i=>`<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${r(i.law_name||"\u6CD5\u898F")}</strong>
                  <span>${r(i.article_no||"")}</span>
                </div>
                ${i.snippet||i.text?`<p>${r(i.snippet||i.text)}</p>`:""}
                ${Pd(i,n)}
              </article>`).join(""):'<p class="cell-empty">\u6C92\u6709\u6CD5\u898F\u4F86\u6E90\u3002</p>'}
    </section>
  </div>`}function ob(e){if(!e)return"";let t=e.diff||{},s=[["\u7B54\u6848\u8B8A\u66F4",t.answer_changed],["\u4F86\u6E90\u6A21\u5F0F\u8B8A\u66F4",t.answer_source_changed],["\u72C0\u614B\u8B8A\u66F4",t.status_changed],["\u6AA2\u7D22\u6A21\u5F0F\u8B8A\u66F4",t.retrieval_mode_changed]],a=(n,i,o)=>`<div class="rag-feedback-rerun-list">
    <strong>${r(n)}</strong>
    ${(i||[]).length?i.map(c=>`<span class="badge badge-${o}">${r(c)}</span>`).join(" "):'<span class="cell-empty">\u7121</span>'}
  </div>`;return`<section class="report-card rag-feedback-rerun" data-feedback-rerun>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">CURRENT PIPELINE RERUN</div>
        <div class="report-title">\u7528\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1\u540C\u4E00\u984C</div>
        <div class="report-sub">\u6B64\u7D50\u679C\u4E0D\u6703\u8986\u5BEB\u539F\u59CB\u5FEB\u7167\uFF1B\u7528\u4F86\u6BD4\u8F03\u4FEE\u6B63\u524D\u5F8C\u3002</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${s.map(([n,i])=>De(i?"warning":"success",`${n}\uFF1A${i?"\u6709":"\u7121"}`)).join("")}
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
        ${a("\u65B0\u589E\u5224\u6C7A\u5F15\u7528",t.citations_added,"ok")}
        ${a("\u79FB\u9664\u5224\u6C7A\u5F15\u7528",t.citations_removed,"warn")}
        ${a("\u65B0\u589E\u6CD5\u898F\u4F86\u6E90",t.laws_added,"ok")}
        ${a("\u79FB\u9664\u6CD5\u898F\u4F86\u6E90",t.laws_removed,"warn")}
      </div>
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">\u539F\u59CB answer_source</span><strong>${r(e.previous?.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">\u76EE\u524D answer_source</span><strong>${r(e.current?.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">\u539F\u59CB\u6AA2\u7D22\u6A21\u5F0F</span><strong>${r(e.previous?.retrieval_mode||"\u2014")}</strong></div>
        <div><span class="muted">\u76EE\u524D\u6AA2\u7D22\u6A21\u5F0F</span><strong>${r(e.current?.retrieval_mode||"\u2014")}</strong></div>
      </div>
    </div>
  </section>`}function cb(e){if(!e)return"";let t=e.summary||{},s=Array.isArray(e.results)?e.results:[],a=(n,i,o="")=>`<div class="metric-card"><div class="metric-label">${r(n)}</div><div class="metric-value">${d(i||0)}</div>${o?`<div class="metric-desc">${r(o)}</div>`:""}</div>`;return`<div class="report-card rag-feedback-evaluation" data-feedback-evaluation="${e.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE COUNTERFACTUAL EVALUATION</div>
        <div class="report-title">\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30 #${e.id}</div>
        <div class="report-sub">\u5171 ${d(e.total||0)} \u7B46 \xB7 ${r(Me(e.duration_ms||0))} \xB7 \u4EE5\u76EE\u524D pipeline \u91CD\u8DD1\uFF0C\u5C0D\u7167\u539F\u59CB\u5FEB\u7167</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${De(t.failed?"warning":"success",t.failed?`${d(t.failed)} \u7B46\u5931\u6557`:"\u5168\u90E8\u5B8C\u6210")}
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-evaluation-metrics">
        ${a("\u6210\u529F",t.succeeded)}
        ${a("\u5931\u6557",t.failed)}
        ${a("\u7B54\u6848\u8B8A\u66F4",t.answer_changed)}
        ${a("\u4F86\u6E90\u6A21\u5F0F\u8B8A\u66F4",t.answer_source_changed)}
        ${a("\u5224\u6C7A\u5F15\u7528\u65B0\u589E",t.citations_added_total)}
        ${a("\u5224\u6C7A\u5F15\u7528\u79FB\u9664",t.citations_removed_total)}
      </div>
      <div class="rag-feedback-evaluation-list">
        ${s.map(n=>`<button type="button" class="rag-feedback-evaluation-row"
              data-feedback-evaluate-open="${n.feedback_id}">
              <span class="rag-feedback-evaluation-question">#${n.feedback_id} ${r(Ir(n.question||"",80))}</span>
              <span class="rag-feedback-evaluation-badges">
                ${De(n.status==="success"?"success":"danger",n.status==="success"?"\u5B8C\u6210":"\u5931\u6557")}
                ${n.diff?.answer_changed?De("warning","\u7B54\u6848\u8B8A\u66F4"):""}
                ${n.diff?.answer_source_changed?De("warning","\u4F86\u6E90\u8B8A\u66F4"):""}
                ${(n.diff?.citations_added||[]).length?De("info",`+${n.diff.citations_added.length} \u5F15\u7528`):""}
                ${(n.diff?.citations_removed||[]).length?De("info",`-${n.diff.citations_removed.length} \u5F15\u7528`):""}
              </span>
            </button>`).join("")}
      </div>
      <details class="rag-feedback-raw">
        <summary>\u5B8C\u6574\u8A55\u4F30 JSON</summary>
        <pre>${r(JSON.stringify(e,null,2))}</pre>
      </details>
    </div>
  </div>`}function lb(e){if(!e)return"";let t=Array.isArray(e.variants)?e.variants:[],s=Array.isArray(e.results)?e.results:[],a=e.summary||{};return`<div class="report-card rag-feedback-experiment" data-feedback-experiment="${e.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE A/B PARAMETER EXPERIMENT</div>
        <div class="report-title">A/B \u53C3\u6578\u5BE6\u9A57 #${e.id}</div>
        <div class="report-sub">${d(e.feedback_ids?.length||0)} \u7B46\u56DE\u994B \xB7 ${d(t.length)} \u500B\u8B8A\u9AD4 \xB7 ${r(Me(e.duration_ms||0))}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${De("info","\u96E2\u7DDA\u6BD4\u8F03")}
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
            ${t.map((n,i)=>{let o=a[n.name]||s[i]?.summary||{},c=n.overrides||{},l=Object.keys(c).length?Object.entries(c).map(([h,b])=>`${h}=${b}`).join(" \xB7 "):"\u76EE\u524D\u8A2D\u5B9A",u=Number(o.succeeded||0),v=u?(Number(o.current_citations_total||0)/u).toFixed(1):"\u2014";return`<tr>
                  <td><strong>${r(n.name)}</strong></td>
                  <td class="mono">${r(l)}</td>
                  <td>${d(u)} / ${d(Number(o.failed||0)+u)}</td>
                  <td>${d(o.answer_changed||0)}</td>
                  <td>${d(o.answer_source_changed||0)}</td>
                  <td>${r(v)}</td>
                  <td>${r(Me(o.avg_duration_ms||0))}</td>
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
  </div>`}function db(e){if(!e)return"";let t=e.totals||{},s=Array.isArray(e.alerts)?e.alerts:[],a=Array.isArray(e.by_root_cause)?e.by_root_cause:[],n=Array.isArray(e.daily)?e.daily:[],i={info:"info",warning:"warn",danger:"danger"};return`<div class="report-card rag-feedback-report" data-feedback-report>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUALITY REPORT</div>
        <div class="report-title">\u54C1\u8CEA\u9031\u5831\uFF08\u6700\u8FD1 ${d(e.period?.days||7)} \u5929\uFF09</div>
        <div class="report-sub">${r(_e(e.generated_at))} \xB7 ${r(e.period?.start||"")} \uFF5E ${r(e.period?.end||"")}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="download-report">${g("download",13)}<span>\u4E0B\u8F09 Markdown</span></button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-report-metrics">
        <div class="metric-card"><div class="metric-label">\u56DE\u994B</div><div class="metric-value">${d(t.feedback||0)}</div><div class="metric-desc">\u610F\u898B ${d(t.unsatisfied||0)}</div></div>
        <div class="metric-card"><div class="metric-label">\u610F\u898B\u7387</div><div class="metric-value">${t.unsatisfied_rate==null?"\u2014":`${Number(t.unsatisfied_rate).toFixed(1)}%`}</div><div class="metric-desc">\u524D\u671F ${t.previous_unsatisfied_rate==null?"\u2014":`${Number(t.previous_unsatisfied_rate).toFixed(1)}%`}</div></div>
        <div class="metric-card"><div class="metric-label">\u53EF\u884C\u52D5</div><div class="metric-value">${d(t.actionable||0)}</div><div class="metric-desc">\u5F85\u8655\u7406 ${d(t.untriaged_actionable||0)}</div></div>
        <div class="metric-card"><div class="metric-label">Issue</div><div class="metric-value">${d(t.open_issues||0)}</div><div class="metric-desc">\u672A\u7D50\u6848</div></div>
        <div class="metric-card"><div class="metric-label">\u5F85\u5BE9\u62BD\u6A23</div><div class="metric-value">${d(t.unreviewed_reviews||0)}</div><div class="metric-desc">\u4E3B\u52D5\u5B78\u7FD2\u4F47\u5217</div></div>
        <div class="metric-card"><div class="metric-label">\u8A55\u4F30\uFF0F\u5BE6\u9A57</div><div class="metric-value">${d(t.evaluations||0)} / ${d(t.experiments||0)}</div><div class="metric-desc">\u672C\u671F\u5831\u544A</div></div>
      </div>
      <div class="rag-feedback-report-alerts">
        ${s.length?s.map(o=>`<div class="rag-feedback-report-alert is-${i[o.level]||"info"}">
                  ${De(o.level==="danger"?"danger":o.level==="warning"?"warning":"info",o.level)}
                  <span>${r(o.message)}</span>
                </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8B66\u793A\u3002</p>'}
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">\u932F\u8AA4\u968E\u6BB5</div>
          ${a.length?a.map(o=>`<div class="rag-feedback-attribution-row">
                    <span>${r(o.label||o.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.count)||0)/Math.max(...a.map(c=>Number(c.count)||0),1)*100)}%"></i></span>
                    <strong>${d(o.count)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u5C1A\u672A\u6A19\u8A3B\u3002</p>'}
        </div>
        <div>
          <div class="report-section-title">\u6BCF\u65E5\u8DA8\u52E2</div>
          ${n.length?n.map(o=>`<div class="rag-feedback-daily-row">
                    <span>${r(o.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.unsatisfied)||0)/Math.max(Number(o.total)||1,1)*100)}%"></i></span>
                    <strong>${d(o.unsatisfied)} / ${d(o.total)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8CC7\u6599\u3002</p>'}
        </div>
      </div>
      <details class="rag-feedback-raw">
        <summary>Markdown \u5831\u544A</summary>
        <pre>${r(e.markdown||"")}</pre>
      </details>
    </div>
  </div>`}function ub(e){if(!e?.issue)return"";let t=e.issue,s=Array.isArray(e.feedback)?e.feedback:[],a=Array.isArray(e.daily)?e.daily:[],n=Array.isArray(e.by_reason)?e.by_reason:[],i=Math.max(...a.map(o=>Number(o.total)||0),1);return`<div class="report-card rag-feedback-issue-detail" data-issue-detail="${t.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">ISSUE DETAIL \xB7 #${t.id}</div>
        <div class="report-title">${r(t.title)}</div>
        <div class="report-sub">${r(Fd(To,t.root_cause_stage))} \xB7 ${r(Rr[t.status]||t.status)} \xB7 ${d(t.feedback_count||0)} \u7B46\u56DE\u994B</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${De(t.status==="resolved"?"success":t.status==="dismissed"?"neutral":"warning",Rr[t.status]||t.status)}
        <button class="judgment-dialog-close" type="button" data-issue-action="close" aria-label="\u95DC\u9589 Issue \u8A73\u60C5">${g("x",14)}</button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-issue-metrics">
        <div class="metric-card"><div class="metric-label">\u95DC\u806F\u56DE\u994B</div><div class="metric-value">${d(s.length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u610F\u898B</div><div class="metric-value">${d(s.filter(o=>o.sentiment==="unsatisfied").length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u5F85\u8655\u7406</div><div class="metric-value">${d(s.filter(o=>o.status==="new").length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u5DF2\u89E3\u6C7A</div><div class="metric-value">${d(s.filter(o=>o.status==="resolved").length)}</div></div>
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">\u6BCF\u65E5\u8DA8\u52E2</div>
          ${a.length?a.map(o=>`<div class="rag-feedback-daily-row">
                    <span>${r(o.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.total)||0)/i*100)}%"></i></span>
                    <strong>${d(o.total)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8DA8\u52E2\u8CC7\u6599\u3002</p>'}
        </div>
        <div>
          <div class="report-section-title">\u539F\u56E0\u5206\u5E03</div>
          ${n.length?n.map(o=>`<div class="rag-feedback-attribution-row">
                    <span>${r(o.label||o.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.count)||0)/Math.max(...n.map(c=>Number(c.count)||0),1)*100)}%"></i></span>
                    <strong>${d(o.count)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u539F\u56E0\u8CC7\u6599\u3002</p>'}
        </div>
      </div>
      <form class="rag-feedback-issue-form" data-issue-form data-issue-id="${t.id}">
        <label>\u72C0\u614B
          <select class="input" name="status">
            ${Object.entries(Rr).map(([o,c])=>`<option value="${o}" ${t.status===o?"selected":""}>${r(c)}</option>`).join("")}
          </select>
        </label>
        <label>\u56B4\u91CD\u5EA6
          <select class="input" name="severity">
            ${["low","medium","high"].map(o=>`<option value="${o}" ${t.severity===o?"selected":""}>${r(Mo[o]||o)}</option>`).join("")}
          </select>
        </label>
        <label class="rag-feedback-issue-form-wide">Linked PR
          <input class="input" type="url" name="linked_pr_url" maxlength="1000" value="${r(t.linked_pr_url||"")}" placeholder="https://github.com/..." />
        </label>
        <div class="rag-feedback-issue-form-actions">
          <span class="rag-feedback-issue-batch-hint">\u6279\u6B21\u5957\u7528\u5230 ${d(s.length)} \u7B46\u95DC\u806F\u56DE\u994B</span>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="plan">${g("clock",13)}<span>\u6A19\u8A18\u5DF2\u6392\u5165</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="resolve">${g("check",13)}<span>\u5168\u90E8\u89E3\u6C7A</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="dismiss">${g("x",13)}<span>\u5168\u90E8\u5FFD\u7565</span></button>
          <button class="btn btn-primary btn-sm" type="submit">${g("check",13)}<span>\u5132\u5B58 Issue</span></button>
        </div>
      </form>
      <div class="rag-feedback-issue-feedback-list">
        ${s.length?s.map(o=>`<button type="button" class="rag-feedback-issue-feedback-row" data-issue-feedback-open="${o.id}">
                  <span class="rag-feedback-issue-feedback-main">
                    <strong>${r(Ir(o.question,100))}</strong>
                    <small>#${o.id} \xB7 ${r(_e(o.created_at))} \xB7 ${r((o.reasons||[]).join(", ")||"\u672A\u5206\u985E")}</small>
                  </span>
                  ${De(Gf[o.status]||"neutral",Jf[o.status]||o.status)}
                </button>`).join(""):'<p class="cell-empty">\u9019\u500B\u7FA4\u7D44\u9084\u6C92\u6709\u56DE\u994B\u3002</p>'}
      </div>
    </div>
  </div>`}function pb(e){return!Array.isArray(e)||!e.length?"":`<div class="report-section rag-feedback-conversation">
    <div class="report-section-title">\u6574\u6BB5\u5C0D\u8A71\u6642\u9593\u7DDA \xB7 ${d(e.length)} \u8F2A</div>
    <div class="rag-feedback-conversation-list">
      ${e.map(t=>`<div class="rag-feedback-conversation-turn ${t.feedback_id?"has-feedback":""}">
            <div class="rag-feedback-conversation-meta">
              <span class="badge badge-neutral">\u7B2C ${d(Number(t.turn_index||0)+1)} \u8F2A</span>
              ${t.feedback_id?De(t.feedback_scope==="conversation"?"warning":"info",`\u56DE\u994B #${t.feedback_id}${t.feedback_scope==="conversation"?" \xB7 \u6574\u6BB5\u5C0D\u8A71":""}`):""}
              <span class="muted">${r(_e(t.created_at))}</span>
            </div>
            <div class="rag-feedback-conversation-question">${r(t.question||"")}</div>
            <div class="rag-feedback-conversation-answer">${r(t.answer_preview||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</div>
          </div>`).join("")}
    </div>
  </div>`}function mb(e,t=[]){let s=No(e),a=Dd(e),n=["batched","delivered","verifying","accepted"].includes(String(e.opencode_state||"")),i=e.opencode_batch_code?`\u6279\u6B21 ${e.opencode_batch_code}`:e.opencode_batch_id?`\u6279\u6B21 #${e.opencode_batch_id}`:"\u6279\u6B21",o=e.expected_answer_mode&&e.expected_answer_mode!=="unknown"?e.expected_answer_mode:"unknown",c=e.expected_refusal||"unspecified";return`<div class="report-section rag-feedback-triage-section">
    <div class="rag-feedback-triage-head">
      <div>
        <div class="report-section-title">\u7BA1\u7406\u8005\u6279\u6CE8</div>
        <p class="rag-feedback-triage-note">\u5148\u5224\u65B7\u8655\u7406\u65B9\u5F0F\u8207\u554F\u984C\u985E\u578B\uFF0C\u518D\u5BEB\u4E0B\u300C\u61C9\u8A72\u600E\u9EBC\u6539\u300D\u8207\u9A57\u6536\u6A19\u6E96\uFF1B\u6839\u56E0\u4EA4\u7531 OpenCode \u8A3A\u65B7\uFF0C\u4E0D\u9700\u8981\u7BA1\u7406\u8005\u9810\u5224\u3002</p>
      </div>
      <span class="badge badge-neutral">${r(Fa[e.opencode_state]||e.opencode_state||"\u672A\u6A19\u8A18")}</span>
    </div>
    ${n?`<div class="rag-feedback-triage-locked">\u6B64\u56DE\u994B\u5DF2\u51CD\u7D50\u65BC ${r(i)}\uFF08${r(Fa[e.opencode_state]||e.opencode_state)}\uFF09\uFF0C\u6279\u6CE8\u898F\u683C\u4E0D\u53EF\u518D\u4FEE\u6539\u3002\u8ACB\u81F3\u300COpencode\u5DE5\u4F5C\u9A57\u6536\u300D\u9000\u56DE\u5F8C\u518D\u4FEE\u6539\u3002</div>`:""}
    <form class="rag-feedback-triage rag-feedback-triage-simple" data-feedback-triage>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>\u8655\u7406\u65B9\u5F0F</legend>
        <div class="rag-feedback-choice-options">
          ${Eo.map(([l,u,v])=>`<label class="rag-feedback-choice-pill" title="${r(v)}">
                <input type="radio" name="disposition" value="${l}" ${s===l?"checked":""} />
                <span>${r(u)}</span>
              </label>`).join("")}
        </div>
      </fieldset>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>\u554F\u984C\u985E\u578B</legend>
        <div class="rag-feedback-choice-options">
          ${jo.map(([l,u,v])=>`<label class="rag-feedback-choice-pill" title="${r(`root cause \u9810\u8A2D\uFF1A${v.root_cause_stage}`)}">
                <input type="radio" name="problem_type" value="${l}" ${a===l?"checked":""} />
                <span>${r(u)}</span>
              </label>`).join("")}
        </div>
      </fieldset>
      <div class="rag-feedback-triage-row rag-feedback-triage-wide">
        <fieldset class="rag-feedback-choice-group">
          <legend>\u56B4\u91CD\u5EA6</legend>
          <div class="rag-feedback-choice-options">
            ${["low","medium","high"].map(l=>`<label class="rag-feedback-choice-pill">
                    <input type="radio" name="severity" value="${l}" ${(e.severity||"medium")===l?"checked":""} />
                    <span>${r(Mo[l]||l)}</span>
                  </label>`).join("")}
          </div>
        </fieldset>
      </div>
      <label class="rag-feedback-triage-wide">\u61C9\u8A72\u600E\u9EBC\u6539\uFF08expected_behavior\uFF09
        <textarea class="input" name="expected_behavior" rows="3" maxlength="4000"
          placeholder="\u8ACB\u63CF\u8FF0\uFF1A\u2460\u61C9\u5F15\u7528\u4EC0\u9EBC \u2461\u4E0D\u61C9\u51FA\u73FE\u4EC0\u9EBC \u2462\u56DE\u7B54\u61C9\u5305\u542B\u7684\u91CD\u9EDE">${r(e.expected_behavior||"")}</textarea>
      </label>
      <label class="rag-feedback-triage-wide" data-opencode-criteria ${s==="opencode"?"":"hidden"}>\u9A57\u6536\u6A19\u6E96\uFF08\u6BCF\u884C\u4E00\u689D\uFF1B\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\u81F3\u5C11\u4E00\u689D\uFF09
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
              ${Yf.map(([l,u])=>`<option value="${l}" ${o===l?"selected":""}>${r(u)}</option>`).join("")}
            </select>
          </label>
          <label>\u9810\u671F\u62D2\u7B54
            <select class="input" name="expected_refusal">
              ${Xf.map(([l,u])=>`<option value="${l}" ${c===l?"selected":""}>${r(u)}</option>`).join("")}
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
              ${t.map(l=>`<option value="${l.id}" ${Number(e.issue_id)===Number(l.id)?"selected":""}>#${l.id} ${r(l.title)}\uFF08${d(l.feedback_count||0)} \u7B46\uFF09</option>`).join("")}
            </select>
          </label>
          <label>\u5EFA\u7ACB\u65B0\u7FA4\u7D44
            <input class="input" type="text" name="new_issue_title" maxlength="300" placeholder="\u4F8B\uFF1A\u8FD1\u4E8C\u5E74\u65E5\u671F filter \u672A\u5957\u7528" />
          </label>
          <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="create-issue" data-feedback-id="${e.id}">
            ${g("plus",13)}<span>\u5EFA\u7ACB\u4E26\u9023\u7D50</span>
          </button>
        </div>
      </details>
      <label class="rag-feedback-triage-wide">\u5BE9\u67E5\u5099\u8A3B\uFF08\u50C5\u7BA1\u7406\u8005\u53EF\u898B\uFF09
        <textarea class="input" name="review_comment" rows="2" maxlength="4000"
          placeholder="\u4F8B\uFF1A\u5DF2\u78BA\u8A8D\u662F\u5F15\u7528\u689D\u865F\u932F\u8AA4\uFF1B\u5B8C\u6210\u5F8C\u56DE\u586B PR\u3002">${r(e.review_comment||"")}</textarea>
      </label>
      <div class="rag-feedback-triage-actions">
        <button class="btn btn-primary btn-sm" type="submit" ${n?"disabled":""}>${g("check",13)}<span>\u5132\u5B58\u6279\u6CE8</span></button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="rerun" data-feedback-id="${e.id}">
          ${g("refresh",13)}<span>\u7528\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1</span>
        </button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="promote" data-feedback-id="${e.id}"
          ${e.linked_question_id||!e.actionable||!String(e.expected_behavior||"").trim()?"disabled":""}
          title="${e.linked_question_id?"\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft":"\u9700\u5148\u6A19\u8A18\u53EF\u884C\u52D5\u4E26\u586B\u5BEB expected_behavior"}">
          ${g("plus",13)}<span>${e.linked_question_id?`\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft #${e.linked_question_id}`:"\u5EFA\u7ACB\u984C\u5EAB draft"}</span>
        </button>
      </div>
    </form>
  </div>`}function gb(e,t=[]){let s=e?.snapshot||{},a=s.pipeline_flow,n=a?Da(a,{serverDurationMs:Number(s.duration_ms)||0,embedded:!0}):"",i=Array.isArray(e?.events)?e.events:[],o=pb(e?.conversation),c=`<div class="report-section rag-feedback-priority">
      <div class="rag-feedback-priority-head">
        <span class="report-section-title">\u610F\u898B\u56DE\u994B \xB7 \u6700\u512A\u5148\u6AA2\u8996</span>
        ${De(e.sentiment==="satisfied"?"success":"warning",Rd[e.sentiment]||"\u610F\u898B")}
      </div>
      <div class="rag-feedback-user-reasons">
        <span class="badge badge-neutral">${e.feedback_scope==="conversation"?"\u6574\u6BB5\u5C0D\u8A71":"\u9019\u4E00\u8F2A\u56DE\u7B54"}</span>
        ${(e.reasons||[]).map(l=>`<span class="badge badge-warn">${r(Od(l))}</span>`).join(" ")||'<span class="cell-empty">\u6C92\u6709\u9078\u610F\u898B\u9078\u9805</span>'}
      </div>
      ${e.comment?`<blockquote class="rag-feedback-comment-view">${r(e.comment)}</blockquote>`:'<p class="cell-empty">\u6C92\u6709\u610F\u898B\u5167\u5BB9\u3002</p>'}
      ${e.user_answer?`<div class="rag-feedback-user-answer">
        <div class="rag-feedback-user-answer-label">\u5EFA\u8B70\u7684\u65B0\u7B54\u6848\uFF08\u4F7F\u7528\u8005\u610F\u898B\uFF0C\u672A\u7D93\u9A57\u8B49\uFF1B\u50C5\u4F5C\u984C\u5EAB\u8349\u7A3F\uFF09</div>
        <pre>${r(e.user_answer)}</pre>
      </div>`:""}
    </div>`;return`<section class="report-card rag-feedback-detail" data-feedback-detail="${e.id}">
    ${c}
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">FEEDBACK REPLAY \xB7 #${e.id}</div>
        <div class="report-title">${r(Ir(e.question,140))}</div>
        <div class="report-sub">\u9001\u51FA\u6642\u9593 ${r(_e(e.created_at))} \xB7 revision ${d(e.revision)} \xB7 request_id <span class="mono">${r(e.request_id)}</span></div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${De(e.sentiment==="satisfied"?"success":"warning",Rd[e.sentiment]||"\u610F\u898B")}
        ${De("neutral",Bd(No(e)))}
        ${e.opencode_state&&e.opencode_state!=="none"?De(e.opencode_state==="accepted"?"success":e.opencode_state==="rejected"?"failed":"warning",Fa[e.opencode_state]||e.opencode_state):""}
        ${e.issue?De("info",`Issue #${e.issue.id}`):""}
        ${e.linked_question_id?De("info",`\u984C\u5EAB #${e.linked_question_id}`):""}
      </div>
    </div>
    ${mb(e,t)}
    <div class="report-section">
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">answer_source</span><strong>${r(e.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">LLM</span><strong>${r(e.llm_model||"\u2014")}</strong></div>
        <div><span class="muted">Embedding</span><strong>${r(e.embedding_model||"\u2014")}</strong></div>
        <div><span class="muted">Reranker</span><strong>${r(e.reranker_model||"\u2014")}</strong></div>
        <div><span class="muted">\u8017\u6642</span><strong>${r(Me(e.duration_ms||0))}</strong></div>
        <div><span class="muted">\u53EF\u7DE8\u8F2F\u81F3</span><strong>${r(_e(e.editable_until))}</strong></div>
        <div><span class="muted">\u984C\u5EAB draft</span><strong>${e.linked_question_id?`#${e.linked_question_id} \xB7 pending_review`:"\u5C1A\u672A\u5EFA\u7ACB"}</strong></div>
      </div>
    </div>
    <div class="report-section">
      <div class="report-section-title">\u91CD\u73FE\u4F7F\u7528\u8005\u770B\u5230\u7684\u554F\u984C\u8207\u56DE\u7B54</div>
      <div class="rag-feedback-replay">
        <div class="rag-feedback-replay-question">${r(s.question||e.question||"")}</div>
        <pre class="rag-feedback-replay-answer">${r(s.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</pre>
        ${s.notice?`<div class="answer-notice">${r(s.notice)}</div>`:""}
      </div>
      ${ib(s,e)}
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
        <pre>${r(JSON.stringify({retrieval:s.retrieval,system_version:e.system_version,decisions:a?.decisions||[]},null,2))}</pre>
      </details>
      <details class="rag-feedback-raw">
        <summary>\u56DE\u994B\u4E8B\u4EF6 ${i.length} \u7B46</summary>
        <pre>${r(JSON.stringify(i,null,2))}</pre>
      </details>
    </div>
  </section>`}function Hd(e,{onStats:t}={}){let s=null,a={sentiment:"unsatisfied"},n=1,i=null,o=null,c=null,l=[],u=null,v=null,h=null,b=null,p=!1,m=Q=>{typeof t=="function"&&t(Q)},y=()=>{e.innerHTML=`<div class="report-card rag-feedback-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">USER FEEDBACK</div>
          <div class="report-title">\u4F7F\u7528\u8005\u56DE\u994B</div>
          <div class="report-sub">\u986F\u793A\u4F7F\u7528\u8005\u9001\u51FA\u7684\u610F\u898B\u9078\u9805\u3001\u5167\u5BB9\u8207 server-side snapshot\uFF1B\u539F\u59CB\u610F\u898B\u50C5\u4F9B\u7BA1\u7406\u8005\u6AA2\u8996\uFF0C\u4EE3\u7406\u532F\u51FA\u4E0D\u542B\u7559\u8A00\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="refresh">${g("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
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
    </div>`},_=()=>{if(!s||p)return;let Q=e.querySelector("[data-feedback-stats]"),N=e.querySelector("[data-feedback-issues]"),ne=e.querySelector("[data-feedback-issue-detail-slot]"),ce=e.querySelector("[data-feedback-filter-slot]"),ee=e.querySelector("[data-feedback-list]"),P=e.querySelector("[data-feedback-evaluation-slot]"),S=e.querySelector("[data-feedback-experiment-slot]"),C=e.querySelector("[data-feedback-report-slot]"),J=e.querySelector("[data-feedback-detail-slot]");Q&&(Q.innerHTML=eb(s.stats||{})),N&&(N.innerHTML=sb(l,a)),ne&&(ne.innerHTML=ub(b)),ce&&(ce.innerHTML=ab(s,a)),ee&&(ee.innerHTML=nb(s,i)),P&&(P.innerHTML=cb(u)),S&&(S.innerHTML=lb(v)),C&&(C.innerHTML=db(h)),J&&(J.innerHTML=o?`${gb(o,l)}${ob(c)}`:""),m(s.stats||{})},L=async()=>{try{let Q=await H.ragFeedbackIssues({limit:100});l=Array.isArray(Q?.issues)?Q.issues:[]}catch{l=[]}p||_()},M=async()=>{qe(e.querySelector('[data-feedback-action="refresh"]'),!0,"\u8B80\u53D6\u4E2D\u2026");try{s=await H.ragFeedbackList({...a,page:n,page_size:25}),_()}catch(Q){let N=e.querySelector("[data-feedback-list]");N&&(N.innerHTML=Fe({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6\u4F7F\u7528\u8005\u56DE\u994B",text:r(Q.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})),q("\u4F7F\u7528\u8005\u56DE\u994B\u8B80\u53D6\u5931\u6557\u3002","danger")}finally{qe(e.querySelector('[data-feedback-action="refresh"]'),!1)}},w=async Q=>{i=Number(Q),c=null,_();try{o=await H.ragFeedbackDetail(i),p||_()}catch(N){q(N.message||"\u7121\u6CD5\u8B80\u53D6\u56DE\u994B\u660E\u7D30\u3002","danger")}},D=Q=>{let N=new FormData(Q);a={sentiment:String(N.get("sentiment")||""),status:String(N.get("status")||""),reason:String(N.get("reason")||""),severity:String(N.get("severity")||""),issue_id:String(N.get("issue_id")||""),root_cause_stage:String(N.get("root_cause_stage")||""),keyword:String(N.get("keyword")||"").trim(),actionable:N.get("actionable")?"1":"",disposition:String(N.get("disposition")||"")},u=null,v=null,b=null,n=1};return e.addEventListener("change",Q=>{let N=Q.target.closest?.('[data-feedback-triage] input[name="disposition"]');if(!N)return;let ce=N.closest("[data-feedback-triage]")?.querySelector("[data-opencode-criteria]");ce&&(ce.hidden=N.value!=="opencode")}),e.addEventListener("submit",async Q=>{let N=Q.target.closest("[data-feedback-filter]");if(N){Q.preventDefault(),D(N),i=null,o=null,c=null,await M();return}let ne=Q.target.closest("[data-issue-form]");if(ne){Q.preventDefault();let ee=ne.dataset.issueId,P=new FormData(ne),S=ne.querySelector('button[type="submit"]');qe(S,!0,"\u5132\u5B58\u4E2D\u2026");try{await H.ragFeedbackIssueUpdate(ee,{status:String(P.get("status")||""),severity:String(P.get("severity")||""),linked_pr_url:String(P.get("linked_pr_url")||""),expected_version:Number(b?.issue?.version||0)||null}),b=await H.ragFeedbackIssueDetail(ee),await L(),_(),q("\u5DF2\u66F4\u65B0\u554F\u984C\u7FA4\u7D44\u3002","ok",4200)}catch(C){if(C.status===409)try{let J=await H.ragFeedbackIssueDetail(ee);b?.issue&&(b.issue.version=J?.issue?.version),q("\u554F\u984C\u7FA4\u7D44\u5DF2\u88AB\u5176\u4ED6\u4EBA\u66F4\u65B0\uFF0C\u5DF2\u8F09\u5165\u6700\u65B0\u7248\u672C\u865F\uFF1B\u8ACB\u78BA\u8A8D\u76EE\u524D\u5167\u5BB9\u5F8C\u518D\u5132\u5B58\u3002","warn",7600)}catch{q(C.message||"\u554F\u984C\u7FA4\u7D44\u66F4\u65B0\u5931\u6557\u3002","danger")}else q(C.message||"\u554F\u984C\u7FA4\u7D44\u66F4\u65B0\u5931\u6557\u3002","danger")}finally{qe(S,!1)}return}let ce=Q.target.closest("[data-feedback-triage]");if(ce){if(Q.preventDefault(),!o)return;let ee=new FormData(ce),P={};e.querySelectorAll("[data-citation-verdict]").forEach(k=>{let A=String(k.value||"").trim(),E=String(k.dataset.citationKey||"").trim();A&&E&&(P[E]=A)});let S=k=>String(ee.get(k)||"").split(`
`).map(A=>A.trim()).filter(Boolean).slice(0,20),C=String(ee.get("disposition")||"pending"),J=String(ee.get("problem_type")||"");if(!["pending","dismiss"].includes(C)&&!J){q("\u8ACB\u5148\u9078\u64C7\u554F\u984C\u985E\u578B\uFF0C\u4E0D\u8981\u76F4\u63A5\u6CBF\u7528\u7CFB\u7D71\u731C\u6E2C\u3002","warn",5200),ce.querySelector('input[name="problem_type"]')?.focus();return}if(J==="data_quality"&&C==="opencode"){q("\u8CC7\u6599\u672C\u8EAB\u6709\u554F\u984C\u8ACB\u9078\u300C\u8CC7\u6599\u554F\u984C\u300D\uFF0C\u4E0D\u8981\u4EA4\u7D66 OpenCode \u6279\u6B21\u3002","warn",5200);return}let O=String(ee.get("expected_behavior")||"").trim(),z=S("acceptance_criteria"),oe=S("required_sources"),le=Object.values(P).includes("wrong");if(J==="citation"&&!le&&!oe.length){q("\u5F15\u7528\u554F\u984C\u8ACB\u5148\u5728\u4E0A\u65B9\u6A19\u8A3B\u4F86\u6E90\u5224\u5B9A\uFF0C\u6216\u586B\u5BEB\u5FC5\u8981\u4F86\u6E90\u3002","warn",5200);let k=e.querySelector("[data-citation-verdict]");k?k.focus():ce.querySelector('textarea[name="required_sources"]')?.focus();return}if(C==="opencode"&&!O){q("\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\uFF0C\u8ACB\u586B\u5BEB\u300C\u61C9\u8A72\u600E\u9EBC\u6539\u300D\u3002","warn",5200),ce.querySelector('textarea[name="expected_behavior"]')?.focus();return}if(C==="opencode"&&!z.length){q("\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\uFF0C\u8ACB\u81F3\u5C11\u586B\u4E00\u689D\u9A57\u6536\u6A19\u6E96\u3002","warn",5200),ce.querySelector('textarea[name="acceptance_criteria"]')?.focus();return}let B=Kf(J),be=C==="data"||J==="data_quality",ue=C==="opencode"&&!be,Ee=ue?"planned":C==="dismiss"?"dismissed":C==="pending"?"new":"triaged",Ie=!!J,Ne=Ie?be?"data_quality":J==="citation"?le?"wrong_citation":"missing_citation":B.correction_type:o.correction_type||"unknown",Ue=Ie?be?"data":B.correction_scope:o.correction_scope||"engine";P.missing=oe.length>0;let ke=ce.querySelector('button[type="submit"]');qe(ke,!0,"\u5132\u5B58\u4E2D\u2026");try{o=await H.ragFeedbackUpdate(o.id,{status:Ee,severity:String(ee.get("severity")||"medium"),actionable:ue||C==="record"&&!!O,expected_behavior:O,correction_type:Ne,correction_scope:Ue,scope_confidence:o.scope_confidence??null,required_sources:oe,forbidden_sources:S("forbidden_sources"),acceptance_criteria:z,root_cause_hypothesis:String(ee.get("root_cause_hypothesis")||""),correct_answer:String(ee.get("correct_answer")||""),opencode_requested:ue,root_cause_stage:Ie?B.root_cause_stage:o.root_cause_stage||"unknown",answer_verdict:Ie?B.answer_verdict:o.answer_verdict||"unknown",expected_answer_mode:String(ee.get("expected_answer_mode")||"unknown"),expected_refusal:String(ee.get("expected_refusal")||"unspecified"),expected_date_from:String(ee.get("expected_date_from")||""),expected_date_to:String(ee.get("expected_date_to")||""),citation_verdicts:P,feedback_scope:String(ee.get("feedback_scope")||"turn")==="conversation"?"conversation":"turn",issue_id:String(ee.get("issue_id")||""),review_comment:String(ee.get("review_comment")||"")}),_(),q("\u5DF2\u5132\u5B58\u56DE\u994B triage\u3002","ok"),s=await H.ragFeedbackList({...a,page:n,page_size:25}),_()}catch(k){q(k.message||"triage \u5132\u5B58\u5931\u6557\u3002","danger")}finally{qe(ke,!1)}}}),e.addEventListener("click",async Q=>{let N=Q.target.closest("[data-feedback-action]");if(N){let J=N.dataset.feedbackAction;if(J==="refresh"){await M();return}if(J==="reset"){a={sentiment:"unsatisfied"},n=1,i=null,o=null,await M();return}if(J==="prev"){if(n<=1)return;n-=1,await M();return}if(J==="next"){if(n>=Number(s?.pages||1))return;n+=1,await M();return}if(J==="report"){qe(N,!0,"\u7522\u751F\u4E2D\u2026");try{h=await H.ragQualityReport(7),_(),q("\u5DF2\u7522\u751F\u6700\u8FD1 7 \u5929\u54C1\u8CEA\u9031\u5831\u3002","ok",5200)}catch(O){q(O.message||"\u54C1\u8CEA\u9031\u5831\u7522\u751F\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="download-report"){if(!h?.markdown)return;Vt(`rag-quality-report-${new Date().toISOString().slice(0,10)}.md`,h.markdown,"text/markdown;charset=utf-8");return}if(J==="experiment"){qe(N,!0,"\u5BE6\u9A57\u4E2D\u2026");try{v=await H.ragFeedbackExperiment({filters:a,limit:5,variants:EXPERIMENT_PRESETS}),_(),q(`\u5DF2\u5B8C\u6210 ${d(v.feedback_ids?.length||0)} \u7B46 A/B \u53C3\u6578\u5BE6\u9A57\u3002`,"ok",6200)}catch(O){q(O.message||"A/B \u5BE6\u9A57\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="evaluate"){qe(N,!0,"\u8A55\u4F30\u4E2D\u2026");try{u=await H.ragFeedbackEvaluate({filters:a,limit:10}),_(),q(`\u5DF2\u5B8C\u6210 ${d(u.total||0)} \u7B46\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30\u3002`,"ok",6200)}catch(O){q(O.message||"\u6279\u6B21\u8A55\u4F30\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="export"){qe(N,!0,"\u532F\u51FA\u4E2D\u2026");try{let O=await H.ragFeedbackExport(a);Vt(`rag-feedback-agent-${new Date().toISOString().slice(0,10)}.jsonl`,O,"application/x-ndjson;charset=utf-8"),q("\u5DF2\u532F\u51FA\u4EE3\u7406\u7528 JSONL\uFF1B\u4E0D\u542B\u539F\u59CB\u7559\u8A00\u3002","ok")}catch(O){q(O.message||"\u532F\u51FA\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="create-issue"){let O=N.dataset.feedbackId,z=N.closest("[data-feedback-triage]"),oe=String(z?.elements.new_issue_title?.value||"").trim();if(oe.length<4){q("\u554F\u984C\u7FA4\u7D44\u6A19\u984C\u81F3\u5C11\u9700\u8981 4 \u500B\u5B57\u3002","warn"),z?.elements.new_issue_title?.focus();return}let le=String(z?.elements.root_cause_stage?.value||"unknown"),B=z?.querySelector('input[name="severity"]:checked')?.value||"medium";qe(N,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let be=await H.ragFeedbackIssueCreate({title:oe,root_cause_stage:le,severity:B,description:""});o=await H.ragFeedbackUpdate(O,{issue_id:be.id}),await L(),_(),q(`\u5DF2\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44 #${be.id} \u4E26\u9023\u7D50\u3002`,"ok",6200)}catch(be){q(be.message||"\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="rerun"){let O=N.dataset.feedbackId;qe(N,!0,"\u91CD\u8DD1\u4E2D\u2026");try{c=await H.ragFeedbackRerun(O),_(),q("\u5DF2\u5B8C\u6210\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1\uFF0C\u8ACB\u67E5\u770B diff\u3002","ok",5200)}catch(z){q(z.message||"\u91CD\u8DD1\u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}if(J==="promote"){let O=N.dataset.feedbackId;qe(N,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let z=await H.ragFeedbackPromote(O);o=z.feedback,await L(),_(),q(z.reused?`\u5DF2\u9023\u7D50\u65E2\u6709\u984C\u5EAB draft #${z.item.id}\u3002`:`\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft #${z.item.id}\uFF08pending_review\uFF09\u3002`,"ok",6200),s=await H.ragFeedbackList({...a,page:n,page_size:25}),_()}catch(z){q(z.message||"\u5EFA\u7ACB\u984C\u5EAB draft \u5931\u6557\u3002","danger")}finally{qe(N,!1)}return}}let ne=Q.target.closest("[data-issue-batch]");if(ne){let J=b?.issue?.id;if(!J)return;let O=String(ne.dataset.issueBatch||""),z=O==="plan"?"\u6A19\u8A18\u70BA\u5DF2\u6392\u5165":O==="resolve"?"\u5168\u90E8\u89E3\u6C7A":"\u5168\u90E8\u5FFD\u7565";if((O==="resolve"||O==="dismiss")&&!window.confirm(`\u78BA\u5B9A\u8981\u5C07\u6B64\u554F\u984C\u7FA4\u7D44\u7684\u5168\u90E8\u56DE\u994B${z}\u55CE\uFF1F`))return;let oe=ne.closest("[data-issue-form]"),le=String(oe?.elements?.linked_pr_url?.value||"").trim();qe(ne,!0,"\u5957\u7528\u4E2D\u2026");try{let B=await H.ragFeedbackIssueBatch(J,{action:O,linked_pr_url:le||null,expected_version:Number(b?.issue?.version||0)||null});b=await H.ragFeedbackIssueDetail(J),await Promise.all([L(),M()]),q(`\u5DF2\u5C07 ${d(B.updated)} \u7B46\u56DE\u994B${z}\u3002`,"ok",4600)}catch(B){if(q(B.message||"\u6279\u6B21\u64CD\u4F5C\u5931\u6557\u3002","danger"),B.status===409)try{let be=await H.ragFeedbackIssueDetail(J);b?.issue&&(b.issue.version=be?.issue?.version),q("\u554F\u984C\u7FA4\u7D44\u5DF2\u88AB\u5176\u4ED6\u4EBA\u66F4\u65B0\uFF0C\u5DF2\u8F09\u5165\u6700\u65B0\u7248\u672C\u865F\uFF1B\u76EE\u524D\u8868\u55AE\u5167\u5BB9\u4FDD\u7559\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u518D\u8A66\u3002","warn",7600)}catch{}}finally{qe(ne,!1)}return}if(Q.target.closest("[data-issue-action]")?.dataset.issueAction==="close"){b=null,_();return}let ee=Q.target.closest("[data-issue-feedback-open]");if(ee){await w(ee.dataset.issueFeedbackOpen);return}let P=Q.target.closest("[data-feedback-evaluate-open]");if(P){await w(P.dataset.feedbackEvaluateOpen);return}let S=Q.target.closest("[data-feedback-issue-id]");if(S){if(Q.target.closest("a"))return;let J=String(S.dataset.feedbackIssueId||"");if(a.issue_id=String(a.issue_id||"")===J?"":J,n=1,i=null,o=null,c=null,u=null,v=null,b=null,a.issue_id)try{b=await H.ragFeedbackIssueDetail(a.issue_id)}catch(O){q(O.message||"\u7121\u6CD5\u8B80\u53D6\u554F\u984C\u7FA4\u7D44\u8A73\u60C5\u3002","danger")}await M();return}let C=Q.target.closest("tr[data-feedback-id]");C&&await w(C.dataset.feedbackId)}),y(),{show(){if(!p)return _(),L(),M()},refresh(){return L(),M()},dispose(){p=!0}}}var Ro={draft:{label:"\u8349\u7A3F",badge:"badge-neutral"},pending_review:{label:"\u5F85\u5BE9",badge:"badge-warn"},changes_requested:{label:"\u9000\u56DE\u4FEE\u6539",badge:"badge-warn"},accepted:{label:"\u5DF2\u6838\u51C6",badge:"badge-ok"},rejected:{label:"\u5DF2\u62D2\u7D55",badge:"badge-danger"},retired:{label:"\u5DF2\u522A\u9664\uFF0F\u9000\u5F79",badge:"badge-neutral"}},xs={law_concept:"\u6CD5\u898F\u6982\u5FF5",article_lookup:"\u6307\u5B9A\u689D\u6587",judgment_lookup:"\u5224\u6C7A\u6AA2\u7D22",structured:"\u7D50\u69CB\u5316\u554F\u984C",general:"\u4E00\u822C\u554F\u984C",refusal:"\u62D2\u7D55\u56DE\u7B54"},_a={easy:"\u7C21\u55AE",medium:"\u4E2D\u7B49",hard:"\u56F0\u96E3"},zd={smoke:"Smoke",core:"Core",full:"Full",holdout:"Holdout"};function za(e){let t=Ro[e]||{label:e||"\u672A\u77E5",badge:"badge-neutral"};return`<span class="badge ${t.badge}">${r(t.label)}</span>`}function Io(e){return String(e||"").split(`
`).map(t=>t.trim()).filter(Boolean)}function fb(e){return Io(e).map(t=>{let[s,a]=t.split("|").map(n=>n.trim());return{law_name:s||"",source_type:a||""}})}function bb(e){return Io(e).map(t=>{let[s,a]=t.split("|").map(n=>n.trim());return{law_name:s||"",article_no:a||""}})}function vb(e){return Io(e).map(t=>({jid:t.trim()}))}function hb(e){return(e?.expected_laws||[]).map(t=>[t.law_name,t.source_type].filter(Boolean).join("|")).join(`
`)}function $b(e){return(e?.expected_articles||[]).map(t=>[t.law_name||t.law_key,t.article_no].filter(Boolean).join("|")).join(`
`)}function yb(e){return(e?.expected_judgments||[]).map(t=>t.jid).join(`
`)}function wb(e){return(e?.tags||[]).join(", ")}function Ha(e){return`<div class="qb-empty">${g("info",18)}<span>${r(e)}</span></div>`}function Po(e){let t=(e.expected_laws||[]).map(i=>i.law_name).filter(Boolean),s=(e.expected_articles||[]).map(i=>`${i.law_name||""} ${i.article_no||""}`.trim()).filter(Boolean),a=(e.expected_judgments||[]).map(i=>i.jid).filter(Boolean),n=[...t.map(i=>`<span class="chip">${r(i)}</span>`),...s.map(i=>`<span class="chip">${r(i)}</span>`),...a.map(i=>`<span class="chip chip-mono">${r(i)}</span>`)];return n.length?`<div class="chips qb-labels">${n.join("")}</div>`:'<span class="qb-muted">\u5C1A\u672A\u6A19\u8A3B expected labels</span>'}function Oo(){return`<details class="qb-import">
    <summary>${g("upload",14)}JSON \u6279\u6B21\u532F\u5165</summary>
    <p class="qb-muted">\u683C\u5F0F\uFF1A<code>{"items":[{question, question_type, difficulty, expected_laws, expected_articles, expected_judgments, reference_answer, tags, rubric}]}</code>\u3002\u76F8\u540C\u984C\u76EE fingerprint \u9810\u8A2D\u66F4\u65B0\u3002</p>
    <textarea class="input" id="qb-import-json" rows="6" placeholder='{"items":[...]}'></textarea>
    <div class="qb-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-qb-action="import-json">${g("upload",13)}<span>\u532F\u5165 JSON</span></button>
    </div>
  </details>`}function _b(e){let t=e?.item||{},s=Array.isArray(e?.warnings)?e.warnings:[],a=Array.isArray(t.tags)?t.tags:[];return`<section class="report-card qb-card qb-ai-result">
    <div class="side-card-head">
      <span class="side-card-title">${g("sparkles",14)}llama-server \u5DF2\u5EFA\u7ACB\u984C\u76EE #${t.id}</span>
      ${za(t.status)}
    </div>
    <div class="qb-ai-answer">
      <strong>${r(t.question||"")}</strong>
      <div class="qb-ai-meta">
        ${r(xs[t.question_type]||t.question_type||"")}
        \xB7 ${r(_a[t.difficulty]||t.difficulty||"")}
        \xB7 ${r(e?.model||"\u672C\u6A5F llama-server")}
      </div>
      ${Po(t)}
      ${t.reference_answer?`<div class="qb-reference"><span class="summary-label">llama-server \u53C3\u8003\u7B54\u6848</span><p>${r(t.reference_answer)}</p></div>`:""}
      ${a.length?`<div class="chips">${a.map(n=>`<span class="chip">${r(n)}</span>`).join("")}</div>`:""}
      ${s.length?`<div class="qb-ai-warnings"><strong>\u9700\u8981\u6CE8\u610F</strong><ul>${s.map(n=>`<li>${r(n)}</li>`).join("")}</ul></div>`:""}
      <div class="qb-actions">
        <button class="btn btn-primary btn-sm" type="button" data-qb-action="review-ai-item">${g("shield",13)}<span>\u524D\u5F80\u9A57\u6536</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="reset-ai">${g("plus",13)}<span>\u518D\u65B0\u589E\u4E00\u984C</span></button>
      </div>
    </div>
    ${Oo()}
  </section>`}function kb(e){return e.aiResult?_b(e.aiResult):`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("sparkles",14)}AI \u984C\u5EAB\u65B0\u589E</span>
      <span class="badge badge-neutral">\u672C\u6A5F llama-server</span>
    </div>
    <form class="qb-form qb-ai-form" data-qb-form="ai-create" id="qb-create-form">
      <label class="field qb-wide">
        <span class="field-label">\u984C\u76EE <span class="field-tag">question</span></span>
        <textarea class="input" name="question" rows="4" required placeholder="\u8F38\u5165\u554F\u984C\uFF0Cllama-server \u6703\u56DE\u7B54\u4E26\u81EA\u52D5\u5224\u65B7\u984C\u578B\u3001\u96E3\u5EA6\u3001\u6CD5\u898F\uFF0F\u689D\u6587\u3001\u53C3\u8003\u7B54\u6848\u8207\u6A19\u7C64\u3002">${r(e.aiQuestion||"")}</textarea>
      </label>
      <p class="qb-form-hint">\u9001\u51FA\u5F8C\u7531\u672C\u6A5F llama-server \u56DE\u7B54\u4E26\u81EA\u52D5\u5EFA\u7ACB\u6B04\u4F4D\uFF1B\u984C\u76EE\u6703\u4EE5\u300C\u5F85\u5BE9\u300D\u5EFA\u7ACB\uFF0C\u4ECD\u9700\u4EBA\u5DE5\u8986\u6838\u5F8C\u624D\u6703\u6210\u70BA benchmark-ready\u3002</p>
      <div class="qb-actions">
        <button class="btn btn-primary" type="submit" ${e.aiLoading?"disabled":""}>${e.aiLoading?'<span class="spinner"></span><span>llama-server \u7522\u751F\u4E2D\u2026</span>':`${g("sparkles",14)}<span>\u8B93 llama-server \u7522\u751F\u4E26\u5EFA\u7ACB</span>`}</button>
        <button class="btn btn-secondary" type="button" data-qb-action="reset-ai" ${e.aiLoading?"disabled":""}>\u6E05\u9664</button>
      </div>
    </form>
    ${Oo()}
  </section>`}function Sb(e){let t=Array.isArray(e?.reviews)?e.reviews:[],s=`<div class="side-card-head">
    <span class="side-card-title">${g("shield",14)}\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304</span>
    <span class="badge badge-neutral badge-mono">${d(t.length)} \u7B46</span>
  </div>`;if(!t.length)return`<section class="qb-review-scores-block">
      ${s}
      <div class="qb-empty qb-score-history-empty">\u5C1A\u7121\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304\uFF1B\u5B8C\u6210\u9A57\u6536\u5F8C\u6703\u986F\u793A\u7D50\u679C\u3001\u9000\u56DE\u539F\u56E0\u8207\u6279\u6CE8\u3002</div>
    </section>`;let a=t.map(n=>{let i=Array.isArray(n.reasons)?n.reasons:[];return`<tr>
        <td class="cell-date">${r(_e(n.created_at))}</td>
        <td>${r(n.reviewer||"\u533F\u540D")}</td>
        <td>${za(n.decision==="approved"?"accepted":n.decision)}</td>
        <td>${r(i.map(o=>Pr[o]||o).join("\u3001")||"\u2014")}</td>
        <td class="qb-score-comment">${r(n.comment||"\u2014")}</td>
      </tr>`}).join("");return`<section class="qb-review-scores-block">
    ${s}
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
        <tbody>${a}</tbody>
      </table>
    </div>
  </section>`}function xb(e){return`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("edit",14)}\u7DE8\u8F2F\u984C\u76EE #${e.id}</span>
      <button class="btn btn-ghost btn-sm" type="button" data-qb-action="new">\u53D6\u6D88\u7DE8\u8F2F</button>
    </div>
    ${Vd(e)}
    <form class="qb-form" data-qb-form="create" id="qb-create-form">
      <input type="hidden" name="item_id" value="${e.id}" />
      <label class="field qb-wide">
        <span class="field-label">\u984C\u76EE <span class="field-tag">question</span></span>
        <textarea class="input" name="question" rows="3" required placeholder="\u4F8B\u5982\uFF1A\u8B49\u5238\u4EA4\u6613\u6CD5\u5C0D\u5167\u7DDA\u4EA4\u6613\u6709\u4EC0\u9EBC\u898F\u7BC4\uFF1F">${r(e?.question||"")}</textarea>
      </label>
      <div class="qb-form-grid">
        <label class="field"><span class="field-label">\u984C\u578B</span>
          <select class="select" name="question_type">${Object.entries(xs).map(([t,s])=>`<option value="${t}" ${e?.question_type===t?"selected":""}>${s}</option>`).join("")}</select>
        </label>
        <label class="field"><span class="field-label">\u96E3\u5EA6</span>
          <select class="select" name="difficulty">${Object.entries(_a).map(([t,s])=>`<option value="${t}" ${e?.difficulty===t?"selected":""}>${s}</option>`).join("")}</select>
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
          <textarea class="input" name="expected_laws" rows="3" placeholder="\u8B49\u5238\u4EA4\u6613\u6CD5&#10;\u9280\u884C\u6CD5|law">${r(hb(e))}</textarea>
        </label>
        <label class="field"><span class="field-label">\u9810\u671F\u689D\u6587 <span class="field-tag">\u6CD5\u898F|\u7B2C 157-1 \u689D</span></span>
          <textarea class="input" name="expected_articles" rows="3" placeholder="\u8B49\u5238\u4EA4\u6613\u6CD5|\u7B2C 157-1 \u689D&#10;\u8B49\u5238\u4EA4\u6613\u6CD5|\u7B2C 171 \u689D">${r($b(e))}</textarea>
        </label>
        <label class="field"><span class="field-label">\u9810\u671F\u5224\u6C7A <span class="field-tag">jid\uFF0C\u6BCF\u884C\u4E00\u7B46</span></span>
          <textarea class="input" name="expected_judgments" rows="3" placeholder="TPDM,113,\u91D1\u8A34,27,20241128,1">${r(yb(e))}</textarea>
        </label>
      </div>
      <label class="field"><span class="field-label">\u53C3\u8003\u7B54\u6848\uFF0Frubric \u8AAA\u660E</span>
        <textarea class="input" name="reference_answer" rows="4" placeholder="\u63D0\u4F9B\u7D66 LLM judge \u8207\u4EBA\u5DE5\u9A57\u6536\u53C3\u8003\uFF1B\u53EF\u7559\u7A7A\uFF0C\u4F46\u54C1\u8CEA\u8A55\u5206\u6703\u8F03\u5F31\u3002">${r(e?.reference_answer||"")}</textarea>
      </label>
      <div class="qb-form-grid">
        <label class="field"><span class="field-label">\u6A19\u7C64 <span class="field-tag">\u9017\u865F\u5206\u9694</span></span>
          <input class="input" name="tags" value="${r(wb(e))}" placeholder="\u5167\u7DDA\u4EA4\u6613, \u8B49\u5238\u4EA4\u6613\u6CD5" />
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
        <button class="btn btn-primary" type="submit">${g("check",14)}<span>\u5132\u5B58\u65B0\u7248\u672C</span></button>
        <button class="btn btn-secondary" type="button" data-qb-action="reset-create">\u6E05\u9664</button>
      </div>
      <div class="qb-form-hint">\u4FEE\u6539\u5DF2\u5B58\u5728\u7684\u984C\u76EE\u6703\u5EFA\u7ACB\u65B0\u7248\u672C\uFF1B\u5DF2\u6838\u51C6\u984C\u76EE\u4FEE\u6539\u5F8C\u6703\u56DE\u5230\u5F85\u5BE9\uFF0C\u9700\u91CD\u65B0\u9A57\u6536\u3002</div>
    </form>
    ${Sb(e)}
    ${Oo()}
  </section>`}function Ab(e,t){return e?xb(e):kb(t)}function qb(e){let t=e?.latest_review||e?.reviews?.[0]||null;if(!t)return'<div class="qb-latest-review is-empty">\u5C1A\u7121\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304</div>';let s=Array.isArray(t.reasons)?t.reasons:[];return`<div class="qb-latest-review" title="${r(`${_e(t.created_at)} \xB7 ${t.reviewer||"\u533F\u540D"}`)}">
    <span class="qb-latest-review-label">\u6700\u8FD1\u9A57\u6536</span>
    ${za(t.decision==="approved"?"accepted":t.decision)}
    ${s.map(a=>`<span class="chip">${r(Pr[a]||a)}</span>`).join("")}
    ${t.comment?`<span class="qb-latest-review-comment">${r(t.comment)}</span>`:""}
    <span class="qb-latest-review-meta">${r(t.reviewer||"\u533F\u540D")} \xB7 ${r(_e(t.created_at))}</span>
  </div>`}function Lb(e){let t=e.status==="retired"||!!e.deleted_at;return`<article class="qb-item" data-qb-item="${e.id}">
    <div class="qb-item-head">
      <span class="qb-id">#${e.id}</span>
      <div class="qb-item-title">
        <strong>${r(e.question)}</strong>
        <span class="qb-meta">
          ${r(xs[e.question_type]||e.question_type)}
          \xB7 ${r(_a[e.difficulty]||e.difficulty)}
          \xB7 v${e.version}
          ${e.stale?' \xB7 <span class="qb-stale">\u5F85\u91CD\u65B0\u9A57\u6536</span>':""}
          ${e.benchmark_ready?' \xB7 <span class="qb-ready">Benchmark ready</span>':""}
        </span>
      </div>
      ${za(e.status)}
    </div>
    <div class="qb-fingerprint mono">fingerprint ${r(e.fingerprint?.slice(0,16)||"\u2014")}</div>
    ${Po(e)}
    <div class="qb-item-foot">
      <span>\u66F4\u65B0 ${r(_e(e.updated_at))}</span>
      ${e.reviewed_by?`<span>\u5BE9\u6838 ${r(e.reviewed_by)}</span>`:""}
      ${e.review_comment?`<span class="qb-comment">${r(e.review_comment)}</span>`:""}
      <div class="qb-actions">
        ${t?`<button class="btn btn-primary btn-sm" type="button" data-qb-action="restore" data-id="${e.id}">${g("refresh",13)}<span>\u5FA9\u539F\u984C\u76EE</span></button>`:`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="edit" data-id="${e.id}">${g("edit",13)}<span>\u7DE8\u8F2F</span></button>
               ${["pending_review","changes_requested"].includes(e.status)?"":`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="submit-review" data-id="${e.id}">${g("upload",13)}<span>${e.status==="draft"?"\u9001\u5BE9":"\u91CD\u65B0\u9001\u5BE9"}</span></button>`}
               <button class="btn btn-secondary btn-sm" type="button" data-qb-action="review" data-id="${e.id}">${g("shield",13)}<span>\u9A57\u6536</span></button>
               <button class="btn btn-ghost btn-sm" type="button" data-qb-action="delete" data-id="${e.id}">${g("trash",13)}<span>\u522A\u9664</span></button>`}
      </div>
      ${qb(e)}
    </div>
  </article>`}function Mb(e){let t=Array.isArray(e.rotations)?e.rotations:[],s=e.rotationCoverage||{},a=Array.isArray(s.gaps)?s.gaps:[],n={question_type:"\u984C\u578B",difficulty:"\u96E3\u5EA6",law:"\u6CD5\u898F",tag:"\u6A19\u7C64",refusal:"\u62D2\u7B54"};return`<div class="qb-rotation">
    <div class="side-card-head">
      <span class="side-card-title">${g("refresh",14)}Holdout \u8986\u84CB\u8207\u9000\u4F11</span>
      <div class="qb-actions">
        <span class="qb-muted">\u5F85\u8655\u7406 ${d(t.length)} \u7B46</span>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="rotation-plan">${g("plus",13)}<span>\u7522\u751F\u9000\u4F11\u63D0\u6848</span></button>
        <button class="btn btn-ghost btn-sm" type="button" data-qb-action="rotation-refresh">${g("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    <p class="qb-muted qb-rotation-note">Holdout \u53EA\u80FD\u7531\u4EBA\u5DE5\u64B0\u5BEB\u65B0\u984C\u76EE\u88DC\u5145\uFF0Cshared \u984C\u76EE\u4E0D\u6703\u81EA\u52D5\u6649\u5347\u3002\u4E0B\u65B9\u7F3A\u53E3\u53EA\u7528\u4F86\u5B89\u6392\u4EBA\u5DE5\u51FA\u984C\uFF1B\u9000\u4F11\u63D0\u6848\u53EA\u91DD\u5C0D\u6709\u5BE6\u969B benchmark \u4F7F\u7528\u3001\u4E14\u8D85\u904E 180 \u5929\u672A\u4F7F\u7528\u7684 holdout \u984C\u76EE\uFF0C\u5957\u7528\u53EA\u6A19\u8A18 stale\uFF0C\u4E0D\u522A\u9664\u984C\u76EE\u3002</p>
    <div class="qb-rotation-coverage">
      <span class="badge badge-neutral">Shared ${d(s.shared||0)}</span>
      <span class="badge badge-neutral">Holdout ${d(s.holdout||0)}</span>
      <span class="badge badge-neutral">\u672A\u4F7F\u7528 holdout ${d(s.unused_holdout||0)}</span>
      ${a.length?a.slice(0,10).map(i=>`<span class="chip">${r(n[i.dimension]||i.dimension)} \xB7 ${r(i.key)} \xB7 shared ${d(i.shared)} / holdout 0</span>`).join(""):'<span class="qb-muted">\u76EE\u524D\u6C92\u6709\u660E\u986F\u7684 holdout \u8986\u84CB\u7F3A\u53E3\u3002</span>'}
    </div>
    ${t.length?`<div class="qb-rotation-list">${t.map(i=>`<div class="qb-rotation-row">
                <div class="qb-rotation-main">
                  <div class="qb-rotation-head">
                    <span class="badge ${i.direction==="promote"?"badge-danger":"badge-warn"}">${i.direction==="promote"?"PROMOTE \xB7 \u5DF2\u505C\u7528":"RETIRE \xB7 STALE"}</span>
                    <span class="qb-muted">#${i.id} \xB7 \u984C\u76EE #${i.item?.id??"\u2014"} v${i.item?.version??"\u2014"} \xB7 ${r(xs[i.item?.question_type]||i.item?.question_type||"")} \xB7 ${r(_a[i.item?.difficulty]||i.item?.difficulty||"")}</span>
                  </div>
                  <div class="qb-rotation-question">${r(i.item?.question||"\u984C\u76EE\u5DF2\u4E0D\u5B58\u5728")}</div>
                  <div class="qb-muted qb-rotation-reason">${r(i.reason||"")}</div>
                </div>
                <div class="qb-rotation-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-qb-action="rotation-apply" data-id="${i.id}" ${i.direction==="promote"?"disabled":""}>${g("check",13)}<span>\u6A19\u8A18 stale</span></button>
                  <button class="btn btn-ghost btn-sm" type="button" data-qb-action="rotation-reject" data-id="${i.id}">${g("x",13)}<span>\u62D2\u7D55</span></button>
                </div>
              </div>`).join("")}</div>`:Ha("\u76EE\u524D\u6C92\u6709\u5F85\u8655\u7406\u7684\u9000\u4F11\u63D0\u6848\u3002")}
  </div>`}function Tb(e){return`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("database",14)}\u984C\u5EAB\u7BA1\u7406</span>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="new">${g("plus",13)}<span>\u65B0\u589E</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="revalidate">${g("refresh",13)}<span>\u91CD\u65B0\u9A57\u8B49</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="export">${g("download",13)}<span>\u532F\u51FA JSON</span></button>
      </div>
    </div>
    ${Mb(e)}
    <form class="qb-filters" data-qb-form="filter">
      <input class="input" name="query" type="search" placeholder="\u641C\u5C0B\u984C\u76EE\u6216\u53C3\u8003\u7B54\u6848" value="${r(e.filters.query)}" />
      <select class="select" name="status">
        <option value="">\u5168\u90E8\u72C0\u614B</option>
        ${Object.entries(Ro).map(([t,s])=>`<option value="${t}" ${e.filters.status===t?"selected":""}>${s.label}</option>`).join("")}
      </select>
      <select class="select" name="question_type">
        <option value="">\u5168\u90E8\u984C\u578B</option>
        ${Object.entries(xs).map(([t,s])=>`<option value="${t}" ${e.filters.question_type===t?"selected":""}>${s}</option>`).join("")}
      </select>
      <select class="select" name="difficulty">
        <option value="">\u5168\u90E8\u96E3\u5EA6</option>
        ${Object.entries(_a).map(([t,s])=>`<option value="${t}" ${e.filters.difficulty===t?"selected":""}>${s}</option>`).join("")}
      </select>
      <div class="qb-tag-filter" data-qb-tag-filter>
        <div class="qb-tag-values">
          ${e.filters.tags.length?e.filters.tags.map(t=>`<span class="chip qb-tag-chip">${r(t)}<button class="qb-tag-remove" type="button" data-qb-action="remove-tag" data-tag="${r(t)}" aria-label="\u79FB\u9664\u6A19\u7C64 ${r(t)}">${g("x",9)}</button></span>`).join(""):'<span class="qb-tag-placeholder">\u6A19\u7C64</span>'}
        </div>
        <button class="qb-tag-add" type="button" data-qb-action="open-tag-search" aria-label="\u52A0\u5165\u6A19\u7C64" aria-haspopup="listbox">${g("plus",13)}</button>
        ${e.filters.tags.map(t=>`<input type="hidden" name="tags" value="${r(t)}" />`).join("")}
        <div class="qb-tag-popover" data-qb-tag-popover hidden>
          <input class="input" type="search" data-qb-tag-search placeholder="\u8F38\u5165\u76F8\u8FD1\u5B57\u641C\u5C0B\u6A19\u7C64\u2026" autocomplete="off" />
          <div class="qb-tag-results" data-qb-tag-results role="listbox" aria-live="polite"></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" type="submit">${g("search",13)}<span>\u7BE9\u9078</span></button>
    </form>
    <div class="qb-list">
      ${e.items.length?e.items.map(t=>Lb(t)).join(""):Ha("\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u984C\u76EE\u3002")}
    </div>
    <div class="qb-pagination">
      <span>\u5171 ${d(e.total)} \u984C</span>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="prev" ${e.offset<=0?"disabled":""}>\u4E0A\u4E00\u9801</button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="next" ${e.offset+e.limit>=e.total?"disabled":""}>\u4E0B\u4E00\u9801</button>
      </div>
    </div>
  </section>`}var Gd=[["pending","\u5F85\u5BE9"],["changes","\u9000\u56DE\u5F85\u4FEE"],["accepted","\u5DF2\u6838\u51C6"]],Co=[["draft","\u8349\u7A3F"],["rejected","\u5DF2\u62D2\u7D55"]],Qd=[["question_unclear","\u984C\u76EE\u4E0D\u6E05\u695A"],["labels_wrong","\u6CD5\u689D\u6A19\u6CE8\u6709\u8AA4"],["answer_wrong","\u53C3\u8003\u7B54\u6848\u6709\u8AA4"],["difficulty_wrong","\u96E3\u5EA6\u6216\u6A19\u7C64\u4E0D\u5C0D"],["other","\u5176\u4ED6"]],Pr=Object.fromEntries(Qd.map(([e,t])=>[e,t]));function Eb(e){let t={pending:["pending_review"],changes:["changes_requested"],accepted:["accepted"],draft:["draft"],rejected:["rejected"]};return t[e]||t.pending}function jb(e){let t=e.stats||{};return{pending:Number(t.pending_review||0),changes:Number(t.changes_requested||0),accepted:Number(t.accepted||0),draft:Number(t.draft||0),rejected:Number(t.rejected||0)}}function Nb(e){let t=[...Gd,...Co].find(([s])=>s===e);return t?t[1]:"\u5F85\u5BE9"}function Cb(e,t){let s=e.reviewFilter||"pending",a={pending:{title:"\u76EE\u524D\u6C92\u6709\u5F85\u5BE9\u984C\u76EE\u3002",text:"\u65B0\u984C\u76EE\u6216\u4FEE\u6539\u5F8C\u7684\u984C\u76EE\u6703\u9032\u5165\u5F85\u5BE9\uFF1B\u6709\u554F\u984C\u7684\u984C\u76EE\u8ACB\u7528\u300C\u9000\u56DE\u300D\u6A19\u8A18\u539F\u56E0\uFF0C\u8B93\u5B83\u79FB\u5230\u9000\u56DE\u5F85\u4FEE\u3002"},changes:{title:"\u76EE\u524D\u6C92\u6709\u9000\u56DE\u5F85\u4FEE\u7684\u984C\u76EE\u3002",text:"\u88AB\u9000\u56DE\u7684\u984C\u76EE\u6703\u7559\u5728\u9019\u88E1\uFF1B\u4FEE\u6539\u4E26\u5B58\u6A94\u5F8C\u6703\u81EA\u52D5\u56DE\u5230\u5F85\u5BE9\uFF0C\u7248\u672C\u865F\u4E5F\u6703\u589E\u52A0\u3002"},accepted:{title:"\u76EE\u524D\u6C92\u6709\u5DF2\u6838\u51C6\u984C\u76EE\u3002",text:"\u984C\u76EE\u901A\u904E\u4EBA\u5DE5\u9A57\u6536\u5F8C\u6703\u5217\u5728\u9019\u88E1\uFF1B\u4E5F\u53EF\u4EE5\u5728\u984C\u5EAB\u7BA1\u7406\u6309\u300C\u9001\u5BE9\u300D\u91CD\u65B0\u9A57\u6536\u3002"},draft:{title:"\u76EE\u524D\u6C92\u6709\u8349\u7A3F\u984C\u76EE\u3002",text:"\u5EFA\u7ACB\u984C\u76EE\u6642\u53D6\u6D88\u52FE\u9078\u300C\u7ACB\u5373\u9001\u5BE9\u300D\u5C31\u6703\u5B58\u6210\u8349\u7A3F\u3002"},rejected:{title:"\u76EE\u524D\u6C92\u6709\u5DF2\u62D2\u7D55\u984C\u76EE\u3002",text:"\u4E0D\u518D\u63A1\u7528\u7684\u984C\u76EE\u53EF\u522A\u9664\uFF1B\u6B77\u53F2 benchmark \u4ECD\u6703\u4FDD\u7559 snapshot\u3002"}}[s]||{title:"\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002",text:"\u5EFA\u7ACB\u65B0\u984C\u76EE\u5F8C\u6703\u51FA\u73FE\u5728\u9019\u88E1\u3002"},n=[`<button class="btn btn-primary btn-sm" type="button" data-qb-action="new">${g("plus",13)}<span>\u65B0\u589E\u984C\u76EE</span></button>`,s==="pending"&&t.changes?`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="review-filter" data-filter="changes">${g("history",13)}<span>\u67E5\u770B\u9000\u56DE\u5F85\u4FEE ${d(t.changes)}</span></button>`:"",s==="pending"&&t.accepted?`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="review-filter" data-filter="accepted">${g("shield",13)}<span>\u67E5\u770B\u5DF2\u6838\u51C6 ${d(t.accepted)}</span></button>`:"",`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="go-manage">${g("database",13)}<span>\u524D\u5F80\u984C\u5EAB\u7BA1\u7406</span></button>`].filter(Boolean).join("");return`<div class="qb-empty qb-empty-block">
    <span class="qb-empty-icon">${g("info",18)}</span>
    <div class="qb-empty-copy">
      <strong>${r(a.title)}</strong>
      <p>${r(a.text)}</p>
      <div class="qb-actions">${n}</div>
    </div>
  </div>`}function Jd(e){return(Array.isArray(e?.latest_review?.reasons)?e.latest_review.reasons:[]).map(s=>Pr[s]||s).filter(Boolean)}function Rb(e,t){let s=Jd(e),n=[e.status==="pending_review"&&e.precheck?.passed===!1?`<span class="qb-review-flag is-warn">${g("alert",10)}\u9810\u6AA2</span>`:"",s.length?`<span class="qb-review-flag">${r(s.slice(0,2).join("\u3001"))}${s.length>2?"\u2026":""}</span>`:""].filter(Boolean).join("");return`<button class="qb-review-item${t?" is-active":""}" type="button" data-qb-action="select-review-item" data-id="${e.id}" aria-pressed="${t?"true":"false"}">
    <span class="qb-review-item-top">
      <span class="qb-id">#${e.id}</span>
      <span class="qb-review-item-meta">
        ${r(xs[e.question_type]||e.question_type)}
        \xB7 ${r(_a[e.difficulty]||e.difficulty)}
        \xB7 v${e.version}
        ${e.benchmark_ready?" \xB7 Benchmark ready":""}
        ${e.stale?' \xB7 <span class="qb-stale">\u5F85\u91CD\u65B0\u9A57\u6536</span>':""}
      </span>
      ${za(e.status)}
    </span>
    <strong>${r(e.question)}</strong>
    ${n?`<span class="qb-review-item-flags">${n}</span>`:""}
  </button>`}function Ib(e){let t=e.precheck||{},s=Array.isArray(t.checks)?t.checks:[];if(!s.length)return"";let a=Array.isArray(t.missing_citations)?t.missing_citations:[];return`<div class="qb-precheck ${t.passed?"is-ok":"is-warn"}">
    <div class="qb-precheck-head">
      ${g(t.passed?"check":"alert",13)}
      <strong>${t.passed?"\u7CFB\u7D71\u9810\u6AA2\u901A\u904E":"\u7CFB\u7D71\u9810\u6AA2\u6709\u8B66\u793A"}</strong>
    </div>
    <div class="qb-precheck-list">
      ${s.map(n=>`<span class="qb-precheck-item ${n.passed?"is-ok":"is-warn"}">${g(n.passed?"check":"alert",11)}${r(n.label||n.key||"")}</span>`).join("")}
    </div>
    ${a.length?`<div class="qb-precheck-missing">\u672A\u5F15\u7528\uFF1A${r(a.join("\u3001"))}</div>`:""}
  </div>`}function Vd(e){if(e.status!=="changes_requested")return"";let t=e.latest_review;if(!t)return"";let s=Jd(e);return`<div class="qb-review-return-note">
    <div class="qb-review-return-note-head">
      ${g("history",13)}
      <strong>\u4E0A\u6B21\u9000\u56DE</strong>
      <span>${r(_e(t.created_at))} \xB7 ${r(t.reviewer||"\u533F\u540D")}</span>
    </div>
    ${s.length?`<div class="chips">${s.map(a=>`<span class="chip">${r(a)}</span>`).join("")}</div>`:""}
    ${t.comment?`<p>${r(t.comment)}</p>`:""}
  </div>`}function Pb(){return Qd.map(([e,t])=>`<label class="qb-reason-chip"><input type="checkbox" name="reasons" value="${e}" /><span>${r(t)}</span></label>`).join("")}function Ob(e){return`<article class="qb-review-pane-card qb-review-decision">
    <div class="qb-review-pane-head">
      <div class="qb-review-pane-title">
        <span class="qb-review-item-meta">#${e.id} \xB7 v${e.version} \xB7 ${r(xs[e.question_type]||e.question_type)} \xB7 ${r(_a[e.difficulty]||e.difficulty)}</span>
        <strong>${r(e.question)}</strong>
      </div>
      <div class="qb-review-pane-side">
        ${za(e.status)}
        <details class="qb-review-actions-more">
          <summary aria-label="\u66F4\u591A\u64CD\u4F5C" title="\u66F4\u591A\u64CD\u4F5C">\u22EF</summary>
          <div class="qb-review-actions-menu">
            <button class="btn btn-ghost btn-sm" type="button" data-qb-action="edit" data-id="${e.id}">${g("edit",12)}<span>\u7DE8\u8F2F</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-qb-action="delete" data-id="${e.id}">${g("trash",12)}<span>\u522A\u9664</span></button>
          </div>
        </details>
      </div>
    </div>

    ${Vd(e)}

    <div class="qb-review-decision-body">
      <section class="qb-review-block">
        <div class="qb-review-block-label">\u53C3\u8003\u7B54\u6848</div>
        ${e.reference_answer?`<p class="qb-review-answer">${r(e.reference_answer)}</p>`:`<p class="qb-review-missing">${g("alert",12)} \u5C1A\u672A\u63D0\u4F9B\u53C3\u8003\u7B54\u6848\uFF0C\u6838\u51C6\u524D\u8ACB\u5148\u78BA\u8A8D\u3002</p>`}
      </section>
      <section class="qb-review-block">
        <div class="qb-review-block-label">\u6A19\u6CE8\u6CD5\u898F\uFF0F\u689D\u6587</div>
        ${Po(e)}
        ${Ib(e)}
      </section>
    </div>

    <form class="qb-review-form" data-qb-form="review" data-id="${e.id}">
      <div class="qb-review-primary-actions">
        <button class="btn btn-primary qb-review-approve" type="button" data-qb-action="decide" data-decision="approved" aria-keyshortcuts="A">${g("check",14)}<span>\u6838\u51C6</span><kbd>A</kbd></button>
        <button class="btn btn-secondary qb-review-return-toggle" type="button" data-qb-action="toggle-return" aria-keyshortcuts="R">${g("edit",14)}<span>\u9000\u56DE\u2026</span><kbd>R</kbd></button>
      </div>
      <div class="qb-review-return" data-qb-return-panel hidden>
        <div class="qb-review-reason-grid">${Pb()}</div>
        <label class="field"><span class="field-label">\u9000\u56DE\u8AAA\u660E\uFF08\u9078\u586B\uFF09</span><textarea class="input" name="return_comment" rows="2" placeholder="\u4E00\u884C\u8AAA\u660E\u8981\u4FEE\u6539\u7684\u5730\u65B9\u3002"></textarea></label>
        <div class="qb-actions">
          <button class="btn btn-primary btn-sm" type="button" data-qb-action="decide" data-decision="changes_requested">${g("send",13)}<span>\u78BA\u8A8D\u9000\u56DE</span></button>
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
        <span>\u5EFA\u7ACB</span><span>${r(_e(e.created_at))}</span>
        <span>\u66F4\u65B0</span><span>${r(_e(e.updated_at))}</span>
        ${e.stale_reason?`<span>Stale</span><span class="qb-stale">${r(e.stale_reason)}</span>`:""}
        ${e.latest_review?`<span>\u6700\u8FD1\u9A57\u6536</span><span>${r(_e(e.latest_review.created_at))} \xB7 ${r(e.latest_review.reviewer||"\u533F\u540D")}</span>`:""}
      </div>
    </details>
  </article>`}function Db(){return`<div class="qb-empty qb-empty-block qb-review-placeholder">
    <span class="qb-empty-icon">${g("info",18)}</span>
    <div class="qb-empty-copy">
      <strong>\u5F9E\u5DE6\u5074\u9078\u64C7\u984C\u76EE</strong>
      <p>\u5148\u770B\u53C3\u8003\u7B54\u6848\u8207\u6A19\u6CE8\uFF1B\u6C92\u554F\u984C\u6309\u300C\u6838\u51C6\u300D\u6703\u81EA\u52D5\u8DF3\u4E0B\u4E00\u984C\uFF0C\u6709\u554F\u984C\u6309\u300C\u9000\u56DE\u300D\u3002J\uFF0FK \u53EF\u4E0A\u4E0B\u5207\u984C\u3002</p>
    </div>
  </div>`}function Bb(e){let t=e.reviewDetail,s=jb(e),a=e.reviewFilter||"pending",n=Gd.map(([m,y])=>`<button class="chip qb-review-tab${a===m?" is-active":""}" type="button" role="tab" aria-selected="${a===m?"true":"false"}" data-qb-action="review-filter" data-filter="${m}"><span>${y}</span><span class="qb-review-tab-count">${d(s[m]||0)}</span></button>`).join(""),i=Co.some(([m])=>m===a)?a:"",o=`<label class="qb-review-more">
    <select class="select" data-qb-review-more aria-label="\u66F4\u591A\u9A57\u6536\u72C0\u614B">
      <option value="">\u66F4\u591A\u2026</option>
      ${Co.map(([m,y])=>`<option value="${m}" ${i===m?"selected":""}>${r(y)} (${d(s[m]||0)})</option>`).join("")}
    </select>
  </label>`,c=e.reviewItems.filter(m=>m.status==="pending_review"&&m.precheck?.passed===!0),l=a==="pending"&&c.length?`<button class="btn btn-secondary btn-sm qb-review-batch" type="button" data-qb-action="batch-approve">${g("check",13)}<span>\u6279\u6B21\u6838\u51C6\u9810\u6AA2\u901A\u904E ${d(c.length)}</span></button>`:"",u={};if(a==="changes")for(let m of e.reviewItems)for(let y of m.latest_review?.reasons||[])u[y]=(u[y]||0)+1;let v=Object.entries(u).sort((m,y)=>y[1]-m[1]).slice(0,4),h=v.length?`<div class="qb-review-reason-summary">${g("alert",12)}<span>\u5E38\u898B\u9000\u56DE\u539F\u56E0\uFF1A${v.map(([m,y])=>`${r(Pr[m]||m)} ${d(y)}`).join(" \xB7 ")}</span></div>`:a==="changes"&&e.reviewItems.length?`<div class="qb-review-reason-summary">${g("info",12)}<span>\u9019\u4E9B\u662F\u820A\u7684\u9000\u56DE\u8CC7\u6599\uFF0C\u7576\u6642\u53EA\u6709\u81EA\u7531\u6587\u5B57\u6279\u6CE8\uFF1B\u65B0\u7684\u9000\u56DE\u6703\u8A18\u9304\u7D50\u69CB\u5316\u539F\u56E0\u3002</span></div>`:"",b=e.reviewItems.length?e.reviewItems.map(m=>Rb(m,Number(t?.id)===Number(m.id))).join(""):`<div class="qb-empty qb-empty-compact">${g("info",16)}<span>\u76EE\u524D\u6C92\u6709${r(Nb(a))}\u984C\u76EE\u3002</span></div>`,p=t?Ob(t):e.reviewItems.length?Db():Cb(e,s);return`<section class="report-card qb-card qb-review-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("shield",14)}\u984C\u5EAB\u4EBA\u5DE5\u9A57\u6536</span>
      <span class="badge ${s.pending?"badge-warn":"badge-neutral"}">\u5F85\u5BE9 ${d(s.pending)}</span>
    </div>
    <p class="qb-review-hint">\u5148\u770B\u53C3\u8003\u7B54\u6848\u8207\u6A19\u6CE8\u3002\u6838\u51C6\u53EA\u9700\u4E00\u6B21\u9EDE\u64CA\uFF0C\u6703\u81EA\u52D5\u8DF3\u4E0B\u4E00\u984C\uFF1B\u6709\u554F\u984C\u518D\u6309\u300C\u9000\u56DE\u300D\u9078\u539F\u56E0\u3002\u7CFB\u7D71\u9810\u6AA2\u53EA\u662F\u8F14\u52A9\uFF0C\u4E0D\u6703\u81EA\u52D5\u6838\u51C6\u3002</p>
    <div class="qb-review-toolbar">
      <div class="qb-review-tabs" role="tablist" aria-label="\u9A57\u6536\u72C0\u614B">${n}</div>
      ${o}
      ${l}
    </div>
    ${h}
    <div class="qb-review-split">
      <aside class="qb-review-list-pane" aria-label="\u9A57\u6536\u984C\u76EE\u6E05\u55AE">
        <div class="qb-review-list">${b}</div>
      </aside>
      <section class="qb-review-detail-pane" aria-live="polite">${p}</section>
    </div>
  </section>`}function kn(e){if(e==null||e==="")return"";let t=Number(e);return Number.isFinite(t)?`${Math.round(t*100)}%`:""}function Fb(e){if(!e||typeof e!="object")return"\u5F15\u7528";let t=String(e.jid||"").trim();if(t)return t;let s=String(e.law_name||"").trim(),a=String(e.article_no||"").trim(),n=`${s} ${a}`.trim();return n||String(e.title||e.text||"\u5F15\u7528").slice(0,80)}function Hb(e){let t=e?.metrics||{},s=t.scores||{},a=[["\u6CD5\u898F\u53EC\u56DE",kn(t.law_recall)],["\u689D\u6587\u53EC\u56DE",kn(t.article_recall)],["\u898F\u5247\u5206",kn(s.deterministic)],["Judge",kn(s.judge)],["\u4EBA\u5DE5",kn(s.human)]].filter(([,n])=>n);return a.length?`<div class="qb-bank-stats">${a.map(([n,i])=>`<span class="qb-bank-stat"><span>${r(n)}</span><strong>${r(i)}</strong></span>`).join("")}</div>`:""}function zb(e){let t=Array.isArray(e?.law_sources)?e.law_sources:[],s=Array.isArray(e?.citations)?e.citations:[],a=t.length?`<div class="qb-bank-sources">${t.map(i=>{let o=String(i.law_name||"\u672A\u547D\u540D\u6CD5\u898F"),c=(i.articles||[]).map(u=>String(u.article_no||"").trim()).filter(Boolean),l=`<strong>${r(o)}</strong>${c.length?`<small>${r(c.join("\u3001"))}</small>`:""}`;return i.law_url?`<a class="qb-bank-law" href="${r(Xt(i.law_url))}" target="_blank" rel="noreferrer">${l}</a>`:`<span class="qb-bank-law">${l}</span>`}).join("")}</div>`:"",n=s.length?`<div class="qb-bank-sources qb-bank-citations">${s.map(i=>`<span class="chip chip-mono">${r(Fb(i))}</span>`).join("")}</div>`:"";return!a&&!n?"":`<div class="qb-bank-answer-block">
    <div class="qb-bank-section-label"><span>\u5F15\u7528\u4F86\u6E90</span><span>${d(t.length+s.length)} \u7B46</span></div>
    ${a}${n}
  </div>`}function Wd(e,t){if(!e)return`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${g("history",20)}</span>
      <strong>\u5C1A\u7121 RAG \u7B54\u6848</strong>
      <span>\u8DD1\u4E00\u6B21 Benchmark \u5F8C\uFF0C\u6700\u8FD1\u4E00\u6B21\u6210\u529F\u56DE\u7B54\u6703\u986F\u793A\u5728\u9019\u88E1\u3002</span>
    </div>`;let s=Number(e.item_version||0),a=Number(t?.version||0),n=s&&a&&s!==a?`<span class="badge badge-warn">\u7B54\u6848 v${s} \xB7 \u984C\u76EE v${a}</span>`:"",i=e.answer_source==="llm"?"LLM \u751F\u6210":e.answer_source==="structured"?"\u6CD5\u898F\u8CC7\u6599\u5EAB":String(e.answer_source||"RAG");return`<div class="qb-bank-answer-meta">
      <span class="badge badge-ok"><span class="status-dot is-ok"></span>RAG \u5B8C\u6210</span>
      <span class="badge badge-neutral">${r(i)}</span>
      ${n}
      <span class="mono">${r(e.run_label||e.run_id||"")}</span>
      <span>${r(_e(e.finished_at))}</span>
      <span>${r(Me(e.duration_ms))}</span>
      ${e.llm_model?`<span class="mono">${r(e.llm_model)}</span>`:""}
    </div>
    <div class="qb-bank-answer-block">
      <div class="qb-bank-section-label"><span>\u56DE\u7B54</span><span>${d(String(e.answer||"").length)} \u5B57</span></div>
      <p class="qb-bank-answer-text">${r(String(e.answer||"").trim()||"\uFF08\u7A7A\u767D\u56DE\u7B54\uFF09")}</p>
    </div>
    ${zb(e)}
    ${Hb(e)}`}function Kd(e,t){let s=e.selectedSuiteId,a=t&&e.suiteAnswers?.[String(s)]?.[String(t.id)]||null;return t?`<div class="qb-bank-answer-head">
      <div class="qb-bank-answer-heading">
        <span class="qb-bank-answer-kicker">${g("sparkles",12)}RAG \u6700\u8FD1\u4E00\u6B21\u7B54\u6848</span>
        <strong class="qb-bank-answer-question">#${t.id} ${r(t.question)}</strong>
      </div>
      ${a?`<span class="qb-bank-answer-state">${r(xs[t.question_type]||t.question_type)} \xB7 v${t.version}</span>`:""}
    </div>
    ${Wd(a,t)}`:`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${g("cube",20)}</span>
      <strong>\u9078\u64C7\u984C\u76EE</strong>
      <span>\u5F9E\u5DE6\u5074\u6E05\u55AE\u9078\u64C7\u4E00\u984C\uFF0C\u67E5\u770B\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u3002</span>
    </div>`}function Yd(e){return`<span class="qb-bank-actions">
    <button class="qb-bank-icon" type="button" data-qb-action="edit" data-id="${e.id}" title="\u7DE8\u8F2F\u984C\u76EE" aria-label="\u7DE8\u8F2F\u984C\u76EE #${e.id}">${g("edit",13)}</button>
    <button class="qb-bank-icon is-danger" type="button" data-qb-action="delete" data-id="${e.id}" title="\u5F9E\u984C\u5EAB\u79FB\u9664" aria-label="\u5F9E\u984C\u5EAB\u79FB\u9664 #${e.id}">${g("trash",13)}</button>
  </span>`}function Ub(e,t,{selected:s,hasAnswer:a}){return`<div class="qb-bank-row${s?" is-active":""}" data-id="${e.id}">
    <button class="qb-bank-select" type="button" data-qb-action="select-bank-item" data-id="${e.id}" aria-pressed="${s?"true":"false"}">
      <span class="qb-bank-index">${String(t+1).padStart(2,"0")}</span>
      <span class="qb-bank-item-copy">
        <strong>${r(e.question)}</strong>
        <small>${r(xs[e.question_type]||e.question_type)} \xB7 v${e.version} \xB7 ${a?"\u5DF2\u6709 RAG \u7B54\u6848":"\u5C1A\u7121 RAG \u7B54\u6848"}</small>
      </span>
    </button>
    ${Yd(e)}
  </div>`}function Gb(e,t,s){return`<article class="qb-bank-full-item" data-id="${e.id}">
    <div class="qb-bank-full-head">
      <span class="qb-bank-index">${String(t+1).padStart(2,"0")}</span>
      <div class="qb-bank-full-title">
        <strong>${r(e.question)}</strong>
        <small>${r(xs[e.question_type]||e.question_type)} \xB7 v${e.version} \xB7 ${r(Ro[e.status]?.label||e.status||"")}</small>
      </div>
      ${Yd(e)}
    </div>
    ${Wd(s,e)}
  </article>`}function Ud(e){let t=e.editingSuite,s=Array.isArray(e.suites)?e.suites:[],a=s.find(p=>Number(p.id)===Number(e.selectedSuiteId))||s[0]||null,n=Array.isArray(a?.items)?a.items:[],i=e.suiteAnswers?.[String(a?.id)]||{},o=n.find(p=>Number(p.id)===Number(e.selectedBankItemId))||null,c=!!e.suiteAnswersLoading,l=String(e.suiteAnswersError||""),u=!!e.suiteManageOpen||!s.length,v=e.bankTab==="full"?"full":"split",h=s.length?`<div class="qb-bank-tabs" role="tablist" aria-label="Benchmark \u984C\u5EAB\u6AA2\u8996">
        <button class="qb-bank-tab${v==="split"?" is-active":""}" type="button" role="tab" aria-selected="${v==="split"?"true":"false"}" data-qb-action="bank-tab" data-tab="split">${g("grid",13)}<span>Benchmark \u984C\u5EAB</span><span class="badge badge-neutral">${d(n.length)}</span></button>
        <button class="qb-bank-tab${v==="full"?" is-active":""}" type="button" role="tab" aria-selected="${v==="full"?"true":"false"}" data-qb-action="bank-tab" data-tab="full">${g("table",13)}<span>\u984C\u5EAB\u5168\u5217\u8868</span><span class="badge badge-neutral">${d(n.length)}</span></button>
      </div>`:"",b="";if(!s.length)b=`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${g("cube",20)}</span>
      <strong>\u5C1A\u672A\u5EFA\u7ACB Benchmark \u984C\u5EAB</strong>
      <span>\u5C55\u958B\u4E0B\u65B9 Suite \u8A2D\u5B9A\u4E26\u5EFA\u7ACB\u984C\u5EAB\u5F8C\uFF0C\u5C31\u80FD\u5728\u9019\u88E1\u700F\u89BD\u984C\u76EE\u8207\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u3002</span>
    </div>`;else if(c)b='<div class="qb-bank-loading"><span class="spinner" aria-hidden="true"></span><span>\u8B80\u53D6\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u4E2D\u2026</span></div>';else{let p=l?Fe({tone:"warn",title:"\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u8B80\u53D6\u5931\u6557",text:r(l)}):"";v==="full"?b=`${p}<div class="qb-bank-full" data-qb-bank-view="full">${n.length?n.map((m,y)=>Gb(m,y,i[String(m.id)]||null)).join(""):Ha("\u9019\u500B benchmark \u984C\u5EAB\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002")}</div>`:b=`${p}<div class="qb-bank-split" data-qb-bank-view="split">
        <div class="qb-bank-list" data-qb-bank-list>${n.length?n.map((m,y)=>Ub(m,y,{selected:Number(m.id)===Number(o?.id),hasAnswer:!!i[String(m.id)]})).join(""):Ha("\u9019\u500B benchmark \u984C\u5EAB\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002")}</div>
        <div class="qb-bank-answer-pane" data-qb-bank-answer>${Kd(e,o)}</div>
      </div>`}return`<section class="report-card qb-card qb-bank-card">
    <div class="side-card-head qb-bank-head">
      <div class="qb-bank-heading">
        <span class="side-card-title">${g("cube",14)}Benchmark \u984C\u5EAB</span>
        <span class="qb-bank-sub">${a?`${r(a.name)} \xB7 v${a.version} \xB7 ${d(a.item_count)} \u984C`:"\u5C1A\u672A\u5EFA\u7ACB suite"}</span>
      </div>
      <div class="qb-bank-controls">
        ${s.length?`<label class="qb-suite-picker"><span>Suite</span><select class="select" data-qb-suite-select aria-label="\u9078\u64C7 benchmark suite">${s.map(p=>`<option value="${p.id}" ${Number(p.id)===Number(a?.id)?"selected":""}>${r(p.name)} \xB7 ${d(p.item_count)} \u984C</option>`).join("")}</select></label>`:""}
        ${a?`<span class="badge ${a.status==="frozen"?"badge-ok":"badge-neutral"}">${a.status==="frozen"?"\u5DF2\u51CD\u7D50":"\u8349\u7A3F"}</span>`:""}
      </div>
    </div>
    ${h}
    ${b}
    <details class="qb-suite-manage" ${u?"open":""}>
      <summary>${g("sliders",14)}Suite \u8A2D\u5B9A\u8207\u7248\u672C <span class="qb-muted">${d(s.length)} \u500B suite \xB7 ${d(e.ready.length)} \u984C benchmark-ready</span></summary>
      <div class="qb-suite-manage-body">
        <form class="qb-suite-form" data-qb-form="suite">
          <input type="hidden" name="suite_id" value="${t?.id||""}" />
          <div class="qb-form-grid">
            <label class="field"><span class="field-label">Suite \u540D\u7A31</span><input class="input" name="name" required value="${r(t?.name||"Pilot 30")}" /></label>
            <label class="field"><span class="field-label">\u7B49\u7D1A</span><select class="select" name="tier">${Object.entries(zd).map(([p,m])=>`<option value="${p}" ${t?.tier===p?"selected":""}>${m}</option>`).join("")}</select></label>
          </div>
          <label class="field"><span class="field-label">\u8AAA\u660E</span><input class="input" name="description" value="${r(t?.description||"30 \u984C pilot\uFF1B\u7528\u65BC RAG benchmark \u8207\u9577\u671F\u540C\u984C\u6BD4\u8F03\u3002")}" /></label>
          <div class="qb-check-list">
            ${e.ready.length?e.ready.map(p=>{let m=t?t.items?.some(y=>Number(y.id)===Number(p.id)):!0;return`<label class="qb-check-row"><input type="checkbox" name="item_ids" value="${p.id}" ${m?"checked":""}/><span><strong>#${p.id}</strong> ${r(p.question)} <small>${r(xs[p.question_type]||p.question_type)}</small></span></label>`}).join(""):Ha("\u6C92\u6709\u5DF2\u9A57\u6536\u4E14 benchmark-ready \u7684\u984C\u76EE\uFF1B\u8ACB\u5148\u5B8C\u6210\u4EBA\u5DE5\u9A57\u6536\u3002")}
          </div>
          <div class="qb-actions">
            <button class="btn btn-primary" type="submit">${g("check",14)}<span>${t?"\u5132\u5B58 suite":"\u5EFA\u7ACB suite"}</span></button>
            ${t?'<button class="btn btn-secondary" type="button" data-qb-action="suite-new">\u53D6\u6D88\u7DE8\u8F2F</button>':""}
          </div>
        </form>
        <div class="qb-list">
          ${s.length?s.map(p=>`<article class="qb-suite">
            <div class="qb-item-head">
              <div class="qb-item-title"><strong>${r(p.name)}</strong><span class="qb-meta">${r(zd[p.tier]||p.tier)} \xB7 v${p.version} \xB7 ${d(p.item_count)} \u984C</span></div>
              <span class="badge ${p.status==="frozen"?"badge-ok":"badge-neutral"}">${p.status==="frozen"?"\u5DF2\u51CD\u7D50":"\u8349\u7A3F"}</span>
            </div>
            <div class="qb-suite-items">${(p.items||[]).slice(0,8).map(m=>`<span class="chip">#${m.id} ${r(m.question.slice(0,22))}${m.question.length>22?"\u2026":""}</span>`).join("")}${p.item_count>8?`<span class="qb-muted">+${p.item_count-8}</span>`:""}</div>
            <div class="qb-actions">
              <button class="btn btn-secondary btn-sm" type="button" data-qb-action="suite-edit" data-id="${p.id}">${g("edit",13)}<span>\u7DE8\u8F2F suite</span></button>
              <button class="btn btn-secondary btn-sm" type="button" data-qb-action="suite-freeze" data-id="${p.id}">${g("shield",13)}<span>\u51CD\u7D50</span></button>
              <button class="btn btn-ghost btn-sm" type="button" data-qb-action="suite-delete" data-id="${p.id}">${g("trash",13)}<span>\u522A\u9664</span></button>
            </div>
          </article>`).join(""):Ha("\u5C1A\u672A\u5EFA\u7ACB benchmark suite\u3002")}
        </div>
      </div>
    </details>
  </section>`}function Qb(e){let t=new FormData(e);return{question:String(t.get("question")||"").trim(),question_type:String(t.get("question_type")||"general"),difficulty:String(t.get("difficulty")||"medium"),visibility:String(t.get("visibility")||"shared"),expected_laws:fb(t.get("expected_laws")),expected_articles:bb(t.get("expected_articles")),expected_judgments:vb(t.get("expected_judgments")),reference_answer:String(t.get("reference_answer")||"").trim(),tags:String(t.get("tags")||"").split(",").map(s=>s.trim()).filter(Boolean),notes:String(t.get("notes")||"").trim(),rubric:{must_refuse:!!e.elements.must_refuse?.checked}}}function Xd(e,{onNavigate:t=null,onStats:s=null}={}){let a={create:"question-create",manage:"question-manage",suite:"benchmark-bank",review:"question-review"},n={tab:"",editing:null,editingFrom:"",editingSuite:null,aiQuestion:"",aiLoading:!1,aiResult:null,items:[],total:0,offset:0,limit:50,filters:{query:"",status:"",question_type:"",difficulty:"",tags:[]},stats:{},suites:[],ready:[],selectedSuiteId:null,selectedBankItemId:null,bankTab:"split",suiteAnswers:{},suiteAnswersLoading:!1,suiteAnswersError:"",suiteManageOpen:!1,reviewItems:[],reviewDetail:null,reviewFilter:"pending",rotations:[],rotationCoverage:{}},i=R=>e.querySelector(`#quality-panel-${a[R]}`),o=(R,F)=>{R&&(R.childElementCount?R.setAttribute("aria-busy","true"):R.innerHTML=`<section class="report-card qb-card"><div class="qb-empty"><span class="spinner"></span><span>${F}</span></div></section>`)},c=R=>{R?.removeAttribute("aria-busy")},l=0,u=null,v=()=>"anonymous",h=()=>{s&&s(n.stats)},b=R=>{t&&t(R),oe(R)},p=async()=>{try{n.stats=await H.questionBankStats()}catch{n.stats={}}h()},m=()=>{let R=i("create");R&&(R.innerHTML=Ab(n.editing,n))},y=(R,F)=>{let G=R?.querySelector("[data-qb-tag-results]");G&&(G.innerHTML=F.length?F.map(se=>`<button class="qb-tag-option" type="button" role="option" data-qb-action="select-tag" data-tag="${r(se.tag)}"><span>${r(se.tag)}</span><small>${d(se.count)}</small></button>`).join(""):'<div class="qb-tag-empty">\u6C92\u6709\u5176\u4ED6\u76F8\u7B26\u6A19\u7C64</div>')},_=async(R,F="")=>{if(!R)return;let G=R.querySelector("[data-qb-tag-results]"),se=++l;G&&(G.innerHTML='<div class="qb-tag-loading"><span class="spinner"></span><span>\u641C\u5C0B\u6A19\u7C64\u2026</span></div>');try{let Y=await H.questionBankTags(F,12);if(se!==l)return;let W=(Y.tags||[]).filter(ve=>!n.filters.tags.includes(ve.tag));y(R,W)}catch(Y){if(se!==l)return;G&&(G.innerHTML=`<div class="qb-tag-empty">${r(Y.message||"\u6A19\u7C64\u641C\u5C0B\u5931\u6557\u3002")}</div>`)}},L=(R,{focus:F=!1}={})=>{if(!R)return;let G=R.querySelector("[data-qb-tag-popover]"),se=R.querySelector("[data-qb-tag-search]");!G||!se||(G.hidden&&(G.hidden=!1,se.value="",_(R,"")),F&&(se.focus(),se.select()))},M=R=>{u&&(window.clearTimeout(u),u=null);let F=R?.querySelector("[data-qb-tag-popover]");F&&(F.hidden=!0)},w=async R=>{let F=String(R||"").trim();F&&(n.filters.tags.includes(F)?n.filters.tags=n.filters.tags.filter(G=>G!==F):n.filters.tags=[...n.filters.tags,F],n.offset=0,await S())},D=()=>{let R=Array.isArray(n.suites)?n.suites:[];if(!R.length)return n.selectedSuiteId=null,n.selectedBankItemId=null,null;let F=R.find(se=>Number(se.id)===Number(n.selectedSuiteId));F||(F=R[0],n.selectedSuiteId=F.id,n.selectedBankItemId=null);let G=Array.isArray(F.items)?F.items:[];return G.some(se=>Number(se.id)===Number(n.selectedBankItemId))||(n.selectedBankItemId=G[0]?.id??null),F},Q=()=>{let R=i("suite");R&&(R.innerHTML=Ud(n))},N=0,ne=async(R,{force:F=!1}={})=>{if(!R)return;let G=++N;if(!F&&n.suiteAnswers[String(R)]){n.suiteAnswersLoading=!1,n.suiteAnswersError="",Q();return}n.suiteAnswersLoading=!0,n.suiteAnswersError="",Q();try{let se=await H.benchmarkSuiteLatestAnswers(R);if(G!==N)return;n.suiteAnswers[String(R)]=se.answers||{}}catch(se){if(G!==N)return;n.suiteAnswersError=se.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}finally{G===N&&(n.suiteAnswersLoading=!1,Q())}},ce=async R=>{n.selectedSuiteId=R,n.selectedBankItemId=null,n.suiteAnswersError="";let F=D();if(!F){Q();return}await ne(F.id)},ee=R=>{n.bankTab=R==="full"?"full":"split",Q()},P=()=>{let R=i("suite");if(!R)return;let F=D(),se=(Array.isArray(F?.items)?F.items:[]).find(W=>Number(W.id)===Number(n.selectedBankItemId))||null;for(let W of R.querySelectorAll(".qb-bank-row")){let ve=Number(W.dataset.id)===Number(n.selectedBankItemId);W.classList.toggle("is-active",ve);let ge=W.querySelector("[data-qb-action='select-bank-item']");ge&&ge.setAttribute("aria-pressed",ve?"true":"false")}let Y=R.querySelector("[data-qb-bank-answer]");Y&&(Y.innerHTML=Kd(n,se))},S=async()=>{let R=i("manage");if(R){u&&(window.clearTimeout(u),u=null),o(R,"\u8B80\u53D6\u984C\u5EAB\u4E2D\u2026");try{let[F,G]=await Promise.all([H.questionBankItems({...n.filters,...n.filters.status==="retired"?{include_deleted:!0}:{}},n.limit,n.offset),H.holdoutRotations("pending",30).catch(()=>({rotations:[]}))]);n.items=F.items||[],n.total=Number(F.total||0),n.stats=F.stats||n.stats,n.rotations=G.rotations||[],n.rotationCoverage=G.coverage||{},c(R),R.innerHTML=Tb(n),h()}catch(F){c(R),R.innerHTML=`<section class="report-card qb-card">${Fe({tone:"danger",title:"\u984C\u5EAB\u8B80\u53D6\u5931\u6557",text:r(F.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}}},C=async({refreshAnswers:R=!1}={})=>{let F=i("suite");if(F){o(F,"\u8B80\u53D6 benchmark \u984C\u5EAB\u4E2D\u2026");try{let[G,se]=await Promise.all([H.benchmarkSuites(),H.benchmarkReadyQuestions(300)]);n.suites=G.suites||[],n.ready=se.items||[];let Y=D();if(n.suiteAnswersError="",n.suiteAnswersLoading=!1,Y&&(R||!n.suiteAnswers[String(Y.id)]))try{let W=await H.benchmarkSuiteLatestAnswers(Y.id);n.suiteAnswers[String(Y.id)]=W.answers||{}}catch(W){n.suiteAnswersError=W.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}c(F),F.innerHTML=Ud(n)}catch(G){c(F),F.innerHTML=`<section class="report-card qb-card">${Fe({tone:"danger",title:"Benchmark \u984C\u5EAB\u8B80\u53D6\u5931\u6557",text:r(G.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}}},J=()=>{let R=i("review");R&&(R.innerHTML=Bb(n))},O=async R=>{let F=n.reviewItems.find(se=>Number(se.id)===Number(R));if(!F)return;n.reviewDetail=F,J();let G=i("review")?.querySelector(".qb-review-detail-pane");G&&window.matchMedia("(max-width: 1020px)").matches&&G.scrollIntoView({behavior:"smooth",block:"start"});try{let se=await H.questionBankItem(F.id);Number(n.reviewDetail?.id)===Number(F.id)&&(n.reviewDetail=se,J())}catch(se){q(se.message||"\u984C\u76EE\u5167\u5BB9\u8B80\u53D6\u5931\u6557\u3002","danger")}},z=async({advanceFromId:R=0}={})=>{let F=i("review");if(!F)return;o(F,"\u8B80\u53D6\u9A57\u6536\u984C\u76EE\u4E2D\u2026");let G=n.reviewFilter||"pending",se=Eb(G),Y=n.reviewItems.map(W=>Number(W.id));try{let W=await Promise.all(se.map(ge=>H.questionBankItems({status:ge},200,0)));n.reviewItems=W.flatMap(ge=>ge.items||[]),n.stats=W[0]?.stats||n.stats;let ve=0;if(R){let ge=Y.indexOf(Number(R)),Ve=ge>=0?Math.min(ge,Math.max(0,n.reviewItems.length-1)):0;ve=Number(n.reviewItems[Ve]?.id||0)}else{let ge=Number(n.reviewDetail?.id||0);ve=n.reviewItems.some(nt=>Number(nt.id)===ge)?ge:Number(n.reviewItems[0]?.id||0)}n.reviewDetail=ve?await H.questionBankItem(ve):null,c(F),J(),h()}catch(W){c(F),F.innerHTML=`<section class="report-card qb-card">${Fe({tone:"danger",title:"\u9A57\u6536\u984C\u76EE\u8B80\u53D6\u5931\u6557",text:r(W.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}};function oe(R){let F=n.tab;n.tab=R;for(let G of Object.keys(a)){let se=i(G);se&&(se.hidden=G!==R)}R==="create"?(F!=="create"&&!n.editing&&(n.aiQuestion="",n.aiResult=null),m()):R==="manage"?S():R==="suite"?C():R==="review"&&z()}let le=R=>{let G=[...n.items,...n.reviewItems,...n.reviewDetail?[n.reviewDetail]:[]].find(Y=>Number(Y.id)===Number(R));n.reviewDetail=G||{id:Number(R)};let se=G?.status;["accepted","rejected","draft"].includes(se)?n.reviewFilter=se:se==="changes_requested"?n.reviewFilter="changes":se&&(n.reviewFilter="pending"),b("review")},B=async R=>{let F=Qb(R),G=Number(R.elements.item_id?.value||0);G||(F.status=R.elements.submit_for_review?.checked?"pending_review":"draft");try{G?(await H.updateQuestionBankItem(G,{...F,change_note:"\u984C\u5EAB\u7BA1\u7406\u4FEE\u6539"}),q("\u5DF2\u5EFA\u7ACB\u65B0\u7248\u672C\uFF0C\u72C0\u614B\u56DE\u5230\u5F85\u5BE9\u3002","ok")):(await H.createQuestionBankItem(F),q(F.status==="draft"?"\u984C\u76EE\u5DF2\u5B58\u70BA\u8349\u7A3F\uFF0C\u53EF\u5728\u984C\u5EAB\u7BA1\u7406\u6309\u300C\u9001\u5BE9\u300D\u3002":"\u984C\u76EE\u5DF2\u5EFA\u7ACB\u4E26\u9001\u4EA4\u4EBA\u5DE5\u9A57\u6536\u3002","ok")),n.editing=null;let se=["manage","suite","review"].includes(n.editingFrom)?n.editingFrom:"manage";n.editingFrom="",n.suiteAnswers={},await p(),b(se)}catch(se){let Y=se.detail||se.payload?.detail,W=Y?.errors?.join(" \xB7 ")||Y?.message||se.message||"\u984C\u76EE\u5132\u5B58\u5931\u6557\u3002";q(W,"danger",8e3)}},be=async R=>{let F=String(new FormData(R).get("question")||"").trim();if(F.length<4){q("\u984C\u76EE\u81F3\u5C11\u9700\u8981 4 \u500B\u5B57\u3002","danger");return}n.aiQuestion=F,n.aiLoading=!0,n.aiResult=null,m();try{let G=await H.createQuestionBankItemWithAI({question:F});n.aiResult=G,n.aiQuestion="",await p(),q(`llama-server \u5DF2\u5EFA\u7ACB\u984C\u76EE #${G.item.id}\uFF0C\u72C0\u614B\u70BA\u5F85\u5BE9\uFF0C\u8ACB\u4EBA\u5DE5\u8986\u6838\u3002`,"ok",8e3)}catch(G){let se=G.detail||G.payload?.detail,Y=se?.errors?.join(" \xB7 ")||se?.message||G.message||"llama-server \u7522\u751F\u5931\u6557\u3002";q(Y,"danger",12e3)}finally{n.aiLoading=!1,m()}},ue=async(R,F)=>{let G=Number(R.dataset.id||0);if(!G)return;let se=F==="changes_requested",Y=se?Array.from(R.querySelectorAll('input[name="reasons"]:checked')).map(ve=>String(ve.value||"").trim()):[],W=se?String(R.querySelector('[name="return_comment"]')?.value||"").trim():String(R.querySelector('[name="note"]')?.value||"").trim();if(se&&!Y.length&&!W){q("\u8ACB\u9078\u64C7\u81F3\u5C11\u4E00\u500B\u9000\u56DE\u539F\u56E0\uFF0C\u6216\u586B\u5BEB\u4E00\u884C\u8AAA\u660E\u3002","warn",5200),R.querySelector('input[name="reasons"]')?.focus();return}try{await H.reviewQuestionBankItem(G,{decision:F,reviewer:v(),reasons:Y,comment:W}),q(F==="approved"?"\u984C\u76EE\u5DF2\u6838\u51C6\uFF0C\u8DF3\u5230\u4E0B\u4E00\u984C\u3002":"\u5DF2\u9000\u56DE\u4E26\u8A18\u9304\u539F\u56E0\uFF0C\u8DF3\u5230\u4E0B\u4E00\u984C\u3002",F==="approved"?"ok":"info"),await p(),await z({advanceFromId:G})}catch(ve){let ge=ve.detail||ve.payload?.detail,Ve=ge?.errors?.join(" \xB7 ")||ge?.message||ve.message||"\u9A57\u6536\u5931\u6557\u3002";q(Ve,"danger",8e3)}},Ee=async R=>{let F=new FormData(R),G=Number(F.get("suite_id")||0),se=Array.from(R.querySelectorAll('input[name="item_ids"]:checked')).map(W=>Number(W.value)),Y={name:String(F.get("name")||"").trim(),tier:String(F.get("tier")||"core"),description:String(F.get("description")||"").trim(),item_ids:se};try{G?(await H.updateBenchmarkSuite(G,Y),q("Benchmark \u984C\u5EAB\u5DF2\u66F4\u65B0\u3002","ok")):(await H.createBenchmarkSuite(Y),q("Benchmark \u984C\u5EAB\u5DF2\u5EFA\u7ACB\u3002","ok")),n.editingSuite=null,n.suiteManageOpen=!0,n.suiteAnswers={},await C()}catch(W){let ve=W.detail||W.payload?.detail,ge=ve?.errors?.join(" \xB7 ")||ve?.message||W.message||"Suite \u5132\u5B58\u5931\u6557\u3002";q(ge,"danger",8e3)}},Ie=async R=>{let F=e.querySelector("[data-qb-tag-filter] [data-qb-tag-popover]:not([hidden])")?.closest("[data-qb-tag-filter]");F&&!R.target.closest("[data-qb-tag-filter]")&&M(F);let G=R.target.closest("[data-qb-action]")?.dataset.qbAction;if(!G)return;let se=R.target.closest("[data-qb-action]"),Y=Number(se.dataset.id||0);if(G==="open-tag-search"){let W=se.closest("[data-qb-tag-filter]");L(W,{focus:!0});return}if(G==="select-tag"){await w(se.dataset.tag);return}if(G==="remove-tag"){await w(se.dataset.tag);return}if(G==="bank-tab"){ee(se.dataset.tab);return}if(G==="select-bank-item"){n.selectedBankItemId=Y,P();return}if(G==="new"){n.editing=null,n.editingFrom="",n.aiQuestion="",n.aiResult=null,n.aiLoading=!1,b("create");return}if(G==="reset-create"){n.editing=null,m();return}if(G==="reset-ai"){n.aiQuestion="",n.aiResult=null,n.aiLoading=!1,m();return}if(G==="edit"){let W=n.suites.find(nt=>Number(nt.id)===Number(n.selectedSuiteId)),ge=[...n.items,...n.reviewItems,...W?.items||[],...n.reviewDetail?[n.reviewDetail]:[]].find(nt=>Number(nt.id)===Y);if(!ge)return;let Ve=ge;try{Ve=await H.questionBankItem(Y)}catch{Ve=ge}n.editing=Ve||ge,n.editingFrom=n.tab,b("create");return}if(G==="review"){le(Y);return}if(G==="review-ai-item"){let W=n.aiResult?.item;if(!W)return;n.reviewFilter="pending",n.reviewDetail=W,b("review");return}if(G==="review-filter"){let W=String(se.dataset.filter||"pending");n.reviewFilter=["pending","changes","accepted","draft","rejected"].includes(W)?W:"pending",n.reviewDetail=null,await z();return}if(G==="select-review-item"){await O(Y);return}if(G==="go-manage"){b("manage");return}if(G==="submit-review"){try{await H.submitQuestionBankItemForReview(Y),q("\u5DF2\u9001\u4EA4\u4EBA\u5DE5\u9A57\u6536\u3002","ok"),await p(),n.tab==="manage"?await S():n.tab==="review"&&await z()}catch(W){let ve=W.detail||W.payload?.detail,ge=ve?.errors?.join(" \xB7 ")||ve?.message||W.message||"\u9001\u5BE9\u5931\u6557\u3002";q(ge,"danger",8e3)}return}if(G==="restore"){if(!window.confirm(`\u78BA\u5B9A\u5FA9\u539F\u984C\u76EE #${Y}\uFF1F\u5FA9\u539F\u5F8C\u6703\u56DE\u5230\u5F85\u5BE9\u72C0\u614B\uFF0C\u9700\u91CD\u65B0\u9A57\u6536\u3002`))return;try{await H.restoreQuestionBankItem(Y),q("\u984C\u76EE\u5DF2\u5FA9\u539F\u4E26\u56DE\u5230\u5F85\u5BE9\u3002","ok"),await p(),await S()}catch(W){let ve=W.detail||W.payload?.detail,ge=ve?.errors?.join(" \xB7 ")||ve?.message||W.message||"\u5FA9\u539F\u5931\u6557\u3002";q(ge,"danger",8e3)}return}if(G==="delete"){if(n.tab==="suite"){let W=D();if(!W||!(W.items||[]).find(ge=>Number(ge.id)===Y)||!window.confirm(`\u78BA\u5B9A\u5F9E\u300C${W.name}\u300D\u79FB\u9664\u984C\u76EE #${Y}\uFF1F\u984C\u76EE\u4ECD\u6703\u4FDD\u7559\u5728\u984C\u5EAB\u7BA1\u7406\u4E2D\u3002`))return;try{await H.removeBenchmarkSuiteItem(W.id,Y),q("\u5DF2\u5F9E Benchmark \u984C\u5EAB\u79FB\u9664\u3002","info"),delete n.suiteAnswers[String(W.id)],Number(n.selectedBankItemId)===Y&&(n.selectedBankItemId=null),await C()}catch(ge){q(ge.message||"\u79FB\u9664\u5931\u6557\u3002","danger")}return}if(!window.confirm(`\u78BA\u5B9A\u522A\u9664\u984C\u76EE #${Y}\uFF1F\u984C\u76EE\u6703\u6A19\u8A18\u70BA retired\uFF0C\u6B77\u53F2 benchmark \u4ECD\u6703\u4FDD\u7559\u3002`))return;try{await H.deleteQuestionBankItem(Y),q("\u984C\u76EE\u5DF2\u522A\u9664\u3002","info"),await p(),n.tab==="review"?(n.reviewDetail=null,await z()):await S()}catch(W){q(W.message||"\u522A\u9664\u5931\u6557\u3002","danger")}return}if(G==="rotation-plan"){se.disabled=!0;try{let W=await H.planHoldoutRotations({max_retirements:3});q(W.generated?`\u5DF2\u7522\u751F ${d(W.generated)} \u7B46 Holdout \u8F2A\u66FF\u63D0\u6848\u3002`:"\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u8F2A\u66FF\u63D0\u6848\u3002",W.generated?"ok":"info",6e3),await S()}catch(W){q(W.message||"\u8F2A\u66FF\u63D0\u6848\u7522\u751F\u5931\u6557\u3002","danger"),se.disabled=!1}return}if(G==="rotation-refresh"){await S();return}if(G==="rotation-apply"||G==="rotation-reject"){let W=G==="rotation-apply",ve=W?"\u78BA\u5B9A\u628A\u9019\u984C\u6A19\u8A18\u70BA stale\uFF1F\u984C\u76EE\u8207\u6B77\u53F2 benchmark \u7D50\u679C\u90FD\u6703\u4FDD\u7559\u3002":"\u62D2\u7D55\u9019\u7B46\u9000\u4F11\u63D0\u6848\uFF1F";if(!window.confirm(ve))return;let ge=window.prompt("\u5BE9\u67E5\u5099\u8A3B\uFF08\u9078\u586B\uFF0C\u50C5\u7BA1\u7406\u8005\u53EF\u898B\uFF09","")||"";se.disabled=!0;try{W?(await H.applyHoldoutRotation(Y,{review_comment:ge}),q("\u5DF2\u5C07 Holdout \u984C\u76EE\u6A19\u8A18 stale\u3002","ok",5e3)):(await H.rejectHoldoutRotation(Y,{review_comment:ge}),q("\u5DF2\u62D2\u7D55 Holdout \u9000\u4F11\u63D0\u6848\u3002","info")),await Promise.all([S(),p()])}catch(Ve){q(Ve.message||"\u8F2A\u66FF\u64CD\u4F5C\u5931\u6557\u3002","danger"),se.disabled=!1}return}if(G==="revalidate"){try{let W=await H.revalidateQuestionBank();q(`\u5DF2\u91CD\u65B0\u9A57\u8B49 ${d(W.checked||0)} \u984C\uFF0C${d(W.stale||0)} \u984C\u9700\u91CD\u65B0\u9A57\u6536\u3002`,"info",7e3),await p(),await S()}catch(W){q(W.message||"\u91CD\u65B0\u9A57\u8B49\u5931\u6557\u3002","danger")}return}if(G==="export"){try{let W=await H.exportQuestionBank({status:""});Vt(`judgment-question-bank-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(W,null,2),"application/json;charset=utf-8")}catch(W){q(W.message||"\u532F\u51FA\u5931\u6557\u3002","danger")}return}if(G==="import-json"){let W=e.querySelector("#qb-import-json");try{let ve=JSON.parse(String(W?.value||"").trim()),ge=await H.importQuestionBank(ve);q(`\u532F\u5165\u5B8C\u6210\uFF1A\u65B0\u589E ${ge.created}\u3001\u66F4\u65B0 ${ge.updated}\u3001\u932F\u8AA4 ${(ge.errors||[]).length}\u3002`,(ge.errors||[]).length?"warn":"ok",8e3),W&&(W.value=""),await p(),await S()}catch(ve){q(ve.message||"JSON \u532F\u5165\u5931\u6557\u3002","danger",8e3)}return}if(G==="prev"||G==="next"){n.offset=Math.max(0,n.offset+(G==="next"?n.limit:-n.limit)),await S();return}if(G==="suite-edit"){let W=n.suites.find(ve=>Number(ve.id)===Y);if(!W)return;n.editingSuite=W,n.suiteManageOpen=!0,C();return}if(G==="suite-new"){n.editingSuite=null,n.suiteManageOpen=!0,C();return}if(G==="suite-freeze"){try{await H.updateBenchmarkSuite(Y,{freeze:!0}),q("Benchmark \u984C\u5EAB\u5DF2\u51CD\u7D50\u4E26\u5EFA\u7ACB\u65B0\u7248\u672C\u3002","ok"),n.editingSuite=null,n.suiteManageOpen=!0,await C()}catch(W){q(W.message||"\u51CD\u7D50\u5931\u6557\u3002","danger")}return}if(G==="suite-delete"){if(!window.confirm(`\u78BA\u5B9A\u522A\u9664 benchmark \u984C\u5EAB #${Y}\uFF1F\u6B77\u53F2 run \u4ECD\u6703\u4FDD\u7559 snapshot\u3002`))return;try{await H.deleteBenchmarkSuite(Y),q("Benchmark \u984C\u5EAB\u5DF2\u522A\u9664\u3002","info"),n.editingSuite=null,n.suiteAnswers={},n.suiteManageOpen=!0,await C()}catch(W){q(W.message||"\u522A\u9664\u5931\u6557\u3002","danger")}return}if(G==="toggle-return"){let ve=se.closest("form[data-qb-form='review']")?.querySelector("[data-qb-return-panel]");if(!ve)return;let ge=!!ve.hidden;ve.hidden=!ge,se.setAttribute("aria-expanded",ge?"true":"false"),ge&&ve.querySelector('input[name="reasons"]')?.focus();return}if(G==="cancel-return"){let W=se.closest("form[data-qb-form='review']"),ve=W?.querySelector("[data-qb-return-panel]");ve&&(ve.hidden=!0),W?.querySelectorAll('input[name="reasons"]:checked').forEach(Ve=>{Ve.checked=!1});let ge=W?.querySelector('[name="return_comment"]');ge&&(ge.value="");return}if(G==="batch-approve"){let W=n.reviewItems.filter(ge=>ge.status==="pending_review"&&ge.precheck?.passed===!0);if(!W.length||!window.confirm(`\u6279\u6B21\u6838\u51C6 ${d(W.length)} \u984C\u7CFB\u7D71\u9810\u6AA2\u901A\u904E\u7684\u984C\u76EE\uFF1F`))return;se.disabled=!0;let ve=0;try{for(let ge of W)await H.reviewQuestionBankItem(ge.id,{decision:"approved",reviewer:v(),reasons:[],comment:"\u7CFB\u7D71\u9810\u6AA2\u901A\u904E\uFF0C\u6279\u6B21\u6838\u51C6\u3002"}),ve+=1;q(`\u5DF2\u6279\u6B21\u6838\u51C6 ${d(ve)} \u984C\u3002`,"ok",4200)}catch(ge){q(`\u6279\u6B21\u6838\u51C6\u4E2D\u65B7\uFF0C\u5DF2\u6838\u51C6 ${d(ve)} \u984C\uFF1A${ge.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}`,"danger",8e3)}finally{se.disabled=!1,await p(),await z()}return}if(G==="decide"){let W=se.closest("form[data-qb-form='review']");W&&await ue(W,String(se.dataset.decision||""))}},Ne=async R=>{let F=R.target.closest("[data-qb-form]");if(!F)return;R.preventDefault();let G=F.dataset.qbForm;if(G==="create")await B(F);else if(G==="ai-create")await be(F);else if(G==="filter"){let se=new FormData(F);n.filters={query:String(se.get("query")||"").trim(),status:String(se.get("status")||""),question_type:String(se.get("question_type")||""),difficulty:String(se.get("difficulty")||""),tags:se.getAll("tags").map(Y=>String(Y).trim()).filter(Boolean)},n.offset=0,await S()}else G==="suite"&&await Ee(F)},Ue=async R=>{let F=R.target.closest?.("form[data-qb-form='filter'] select");if(F){F.form.requestSubmit();return}let G=R.target.closest?.("[data-qb-review-more]");if(G){let W=String(G.value||"");if(!W)return;n.reviewFilter=W,n.reviewDetail=null,await z();return}let se=R.target.closest?.("[data-qb-suite-select]");if(!se)return;let Y=Number(se.value||0);!Y||Y===Number(n.selectedSuiteId)||await ce(Y)},ke=R=>{let F=R.target;F?.matches?.(".qb-suite-manage")&&(n.suiteManageOpen=!!F.open)},k=R=>{let F=R.target.closest?.("[data-qb-action='open-tag-search']");F&&L(F.closest("[data-qb-tag-filter]"))},A=R=>{let F=R.target.closest?.("[data-qb-tag-filter]");F&&(R.relatedTarget&&F.contains(R.relatedTarget)||M(F))},E=R=>{let F=R.target.closest?.("[data-qb-tag-search]");if(!F)return;let G=F.closest("[data-qb-tag-filter]");u&&window.clearTimeout(u),u=window.setTimeout(()=>{_(G,F.value)},160)},K=R=>{let F=R.target.closest?.("[data-qb-tag-search]");if(!F)return;let G=F.closest("[data-qb-tag-filter]");R.key==="Escape"?(R.preventDefault(),M(G),F.blur()):R.key==="Enter"?(R.preventDefault(),G?.querySelector("[data-qb-action='select-tag']")?.click()):R.key==="ArrowDown"&&(R.preventDefault(),G?.querySelector("[data-qb-action='select-tag']")?.focus())},pe=R=>{if(n.tab!=="review")return;let F=i("review");if(!F||F.hidden)return;if(String(R.key||"").toLowerCase()==="escape"){let se=F.querySelector("[data-qb-return-panel]");se&&!se.hidden&&(se.hidden=!0,R.preventDefault());return}if(R.metaKey||R.ctrlKey||R.altKey||R.target?.closest?.("input, textarea, select, [contenteditable='true']"))return;let G=String(R.key||"").toLowerCase();if(G==="a"){let se=F.querySelector("[data-qb-return-panel]");if(se&&!se.hidden)return;let Y=F.querySelector("[data-qb-action='decide'][data-decision='approved']");Y&&(R.preventDefault(),Y.click());return}if(G==="r"){let se=F.querySelector("[data-qb-action='toggle-return']");se&&(R.preventDefault(),se.click());return}if(G==="j"||G==="k"){if(!n.reviewItems.length)return;let se=n.reviewItems.findIndex(ge=>Number(ge.id)===Number(n.reviewDetail?.id)),Y=G==="j"?1:-1,W=se<0?0:Math.min(n.reviewItems.length-1,Math.max(0,se+Y)),ve=n.reviewItems[W];ve&&Number(ve.id)!==Number(n.reviewDetail?.id)&&(R.preventDefault(),O(ve.id))}};e.addEventListener("click",Ie),e.addEventListener("submit",Ne),e.addEventListener("change",Ue),e.addEventListener("toggle",ke,!0),document.addEventListener("keydown",pe),e.addEventListener("mouseover",k),e.addEventListener("mouseout",A),e.addEventListener("input",E),e.addEventListener("keydown",K);let re=async()=>{await p(),n.tab==="create"?m():n.tab==="manage"?await S():n.tab==="suite"?await C({refreshAnswers:!0}):n.tab==="review"&&await z()};return p(),{show:oe,refresh:re,destroy(){u&&window.clearTimeout(u),e.removeEventListener("click",Ie),e.removeEventListener("submit",Ne),e.removeEventListener("change",Ue),e.removeEventListener("toggle",ke,!0),e.removeEventListener("mouseover",k),e.removeEventListener("mouseout",A),e.removeEventListener("input",E),e.removeEventListener("keydown",K),document.removeEventListener("keydown",pe)},getStats:()=>n.stats}}var Do=new Set(["overview","create","manage","suite","review","feedback","opencode-queue","opencode-acceptance"]);function Dr(e){if(e==null||e==="")return"\u2014";let t=Number(e);return Number.isFinite(t)?`${t.toFixed(t>=10?1:2)}%`:"\u2014"}function Zd(e){return e==null?"\u2014":d(e)}function Jb(e){return e.count?e.severity==="danger"?De("failed","\u9700\u8655\u7406"):e.severity==="warn"?De("warning","\u6CE8\u610F"):De("preview","\u63D0\u793A"):De("success","\u901A\u904E")}function Vb(e){return e.count?e.severity==="danger"?"is-danger":e.severity==="warn"?"is-warn":"is-info":"is-ok"}function Wb(e){let t=Number(e.count)||0,s=Math.max(0,Math.min(100,Number(e.percent)||0));return`<div class="quality-check ${Vb(e)}">
    <div class="quality-check-head">
      <span class="quality-check-label">${r(e.label)}</span>
      ${Jb(e)}
    </div>
    <div class="quality-check-value">
      <strong>${d(t)}</strong>
      <span>\u7B46</span>
      <em>${r(Dr(e.percent))}</em>
    </div>
    <div class="quality-check-desc">${r(e.description)}</div>
    <div class="quality-check-track" aria-hidden="true">
      <span style="width:${s}%"></span>
    </div>
  </div>`}function Or(e,t,s){let a=Array.isArray(s)?s:[];if(!a.length)return`<div class="index-chart-card">
      <div class="index-chart-head"><span>${r(e)}</span><span>${r(t)}</span></div>
      <div class="index-chart-empty">DuckDB \u6383\u63CF\u5F8C\u6C92\u6709\u53EF\u5448\u73FE\u7684\u8CC7\u6599\u3002</div>
    </div>`;let n=Math.max(...a.map(i=>Number(i.value)||0),1);return`<div class="index-chart-card">
    <div class="index-chart-head"><span>${r(e)}</span><span>${r(t)}</span></div>
    <div class="distribution">
      ${a.map(i=>{let o=Number(i.value)||0,c=Math.max(1.5,o/n*100);return`<div class="dist-row">
            <span class="dist-label" title="${r(i.label||"\u672A\u5206\u985E")}">${r(i.label||"\u672A\u5206\u985E")}</span>
            <span class="dist-track"><span class="dist-bar" style="width:${c.toFixed(2)}%"></span></span>
            <span class="dist-value">${d(o)}</span>
          </div>`}).join("")}
    </div>
  </div>`}function Kb(e){let t=e.coverage||{},s=e.totals||{},a=e.source||{},n=Number(s.matched_unique_jids??s.matched_rows??0),i=Number(s.matched_rows??n),o=Math.max(0,i-n),c=t.postgres_diff,l=c==null?"\u2014":c===0?"\u8207\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09\u4E00\u81F4":`\u8207\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09\u76F8\u5DEE ${d(Math.abs(c))} \u7B46`,u=t.vector_indexed===null||t.vector_indexed===void 0?t.detail||"\u7121\u6CD5\u53D6\u5F97\u7D22\u5F15\u7D71\u8A08":`${d(t.vector_indexed)} / ${d(t.vector_total)} \xB7 ${t.model||"\u2014"}`;return`<div class="metric-grid quality-coverage-grid">
    <div class="metric-card">
      <div class="metric-label">${g("filter",13)}<span>\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09</span></div>
      <div class="metric-value">${d(n)}</div>
      <div class="metric-foot">citation_count &gt; 0\uFF1B\u542B\u91CD\u8907 ${d(i)} \u7B46${o?`\uFF0C\u91CD\u8907 ${d(o)} \u7B46`:""}\uFF1B\u5171 ${d(s.citation_total)} \u7B46\u5F15\u7528</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${g("database",13)}<span>PostgreSQL \u6536\u9304</span></div>
      <div class="metric-value">${Zd(t.postgres_judgments)}</div>
      <div class="metric-foot">${r(l)}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${g("brain",13)}<span>\u5411\u91CF\u7D22\u5F15</span></div>
      <div class="metric-value">${r(Dr(t.vector_coverage_pct))}</div>
      <div class="metric-foot">${r(u)}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${g("layers",13)}<span>DuckDB \u5019\u9078</span></div>
      <div class="metric-value">${Zd(a.candidate_total)}</div>
      <div class="metric-foot">${d(a.candidate_archive_count)} / ${d(a.archive_count)} \u500B manifest \u6709 candidate_count</div>
    </div>
  </div>`}function Yb(e){return e.length?`<div class="table-wrap">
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
        ${e.map(t=>{let s=(Number(t.missing_court_rows)||0)+(Number(t.missing_normalized_rows)||0)+(Number(t.missing_date_rows)||0)+(Number(t.invalid_date_rows)||0)+(Number(t.missing_title_rows)||0),a=t.candidate_count===null||t.candidate_count===void 0?"\u2014":d(t.candidate_count);return`<tr>
              <td class="cell-jid">
                <span class="mono">${r(t.archive||"\u2014")}</span>
                ${t.version?`<span class="chip">v${r(t.version)}</span>`:""}
              </td>
              <td class="cell-number">${d(t.rows)}</td>
              <td class="cell-number">${a}</td>
              <td class="cell-number">${d(t.matched_unique_jids??t.matched_rows)}</td>
              <td class="cell-number">${r(Dr(t.match_rate))}</td>
              <td class="cell-number">${d(t.short_text_rows)}</td>
              <td class="cell-number">${d(s)}</td>
              <td class="cell-number">${d(t.duplicate_content_rows)}</td>
              <td class="cell-date">${r(_s(t.date_min))} \u2013 ${r(_s(t.date_max))}</td>
            </tr>`}).join("")}
      </tbody>
    </table>
  </div>`:pt({iconName:"table",title:"\u6C92\u6709\u539F\u59CB Parquet \u6A94\u6848",text:"\u5B8C\u6210\u5224\u6C7A RAR \u532F\u5165\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A\u6BCF\u500B\u58D3\u7E2E\u6A94\u7684 DuckDB \u7D71\u8A08\u3002"})}function Xb(e){let t=e.totals||{},s=Number(t.matched_unique_jids??t.matched_rows??0),a=e.source||{},n=Array.isArray(e.checks)?e.checks:[],i=e.summary||{},o=e.distributions||{},c=Array.isArray(e.warnings)?e.warnings:[],l=Oe(a.compressed_bytes||0);return`<div class="report-card quality-report" data-database="quality">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">DUCKDB DATA QUALITY</div>
        <div class="report-title">
          \u539F\u59CB Parquet \u8CC7\u6599\u54C1\u8CEA ${De(e.status||"operational")}
          <span class="chip">raw.parquet</span>
        </div>
        <div class="report-sub">
          ${d(t.rows)} \u7B46 \xB7 ${d(a.raw_files)} \u500B\u6A94\u6848 \xB7
          ${l} \xB7 \u6383\u63CF ${Me(e.scan_ms||0)} \xB7
          ${r(_e(e.generated_at))}
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-quality">
          ${g("download",14)}<span>JSON</span>
        </button>
      </div>
    </div>
    ${c.length?`<div class="report-alert">${Fe({tone:"warn",title:"\u76EE\u524D\u9650\u5236\u8207\u5DEE\u7570",text:c.map(u=>r(u)).join("<br>")})}</div>`:""}
    <div class="summary-strip quality-summary-strip">
      <div class="summary-item">
        <div class="summary-label">\u539F\u59CB\u7B46\u6578</div>
        <div class="summary-value">${d(t.rows)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD\uFF09</div>
        <div class="summary-value">${d(s)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u547D\u4E2D\u7387</div>
        <div class="summary-value">${r(Dr(t.match_rate))}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u91CD\u8907\u6848\u865F</div>
        <div class="summary-value">${d(t.duplicate_jid_rows)}</div>
      </div>
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u54C1\u8CEA\u6AA2\u67E5</span>
        <span class="muted" style="font-size:10.5px">
          ${d(i.ok_count)} \u9805\u901A\u904E \xB7
          ${d(i.warning_count)} \u9805\u6CE8\u610F \xB7
          ${d(i.danger_count)} \u9805\u9700\u8655\u7406 \xB7
          ${d(i.info_count)} \u9805\u63D0\u793A
        </span>
      </div>
      <div class="quality-checks">${n.map(Wb).join("")}</div>
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u6536\u9304\u8986\u84CB</span>
        <span class="muted" style="font-size:10.5px">PostgreSQL \u8207\u5411\u91CF\u7D22\u5F15\u70BA\u5373\u6642\u67E5\u8A62\uFF0C\u4E0D\u662F\u5F9E Parquet \u63A8\u4F30</span>
      </div>
      ${Kb(e)}
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u6A94\u6848\u660E\u7D30</span>
        <span class="muted" style="font-size:10.5px">${d(a.archive_count)} \u500B\u539F\u59CB Parquet</span>
      </div>
      ${Yb(Array.isArray(e.archives)?e.archives:[])}
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u5206\u5E03\u7D71\u8A08</span>
        <span class="muted" style="font-size:10.5px">DuckDB group by / unnest</span>
      </div>
      <div class="quality-dist-grid">
        ${Or("\u6CD5\u9662","\u5224\u6C7A\u7B46\u6578",o.courts)}
        ${Or("\u88C1\u5224\u5E74\u4EFD","\u5224\u6C7A\u7B46\u6578",o.years)}
        ${Or("\u71B1\u9580\u6CD5\u898F","\u63D0\u53CA\u5224\u6C7A\u6578",o.laws)}
        ${Or("\u71B1\u9580\u6848\u7531","\u5224\u6C7A\u7B46\u6578",o.titles)}
      </div>
    </div>
  </div>`}async function Zb(e){let t=ms(),s=`judgment.quality.snapshot.${t?"visitor":"admin"}`,a=()=>{try{let S=JSON.parse(window.localStorage.getItem(s)||"null");return!S?.snapshot||Date.now()-Number(S.saved_at||0)>600*1e3?null:S.snapshot}catch{return null}},n=S=>{if(S)try{window.localStorage.setItem(s,JSON.stringify({snapshot:S,saved_at:Date.now()}))}catch{}};e.innerHTML=`<section class="page data-page quality-page">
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
          ${g("refresh",15)}<span>${t?"\u91CD\u65B0\u6574\u7406":"\u91CD\u65B0\u6383\u63CF"}</span>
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
  </section>`;let i=e.querySelector("#quality-content"),o=e.querySelector("#quality-refresh"),c=e.querySelector("#quality-meta"),l=[...document.querySelectorAll('[data-nav-group="quality"] .nav-sublink[data-nav-tab]')],u={overview:e.querySelector("#quality-panel-overview"),create:e.querySelector("#quality-panel-question-create"),manage:e.querySelector("#quality-panel-question-manage"),suite:e.querySelector("#quality-panel-benchmark-bank"),review:e.querySelector("#quality-panel-question-review"),feedback:e.querySelector("#quality-panel-feedback"),"opencode-queue":e.querySelector("#quality-panel-opencode-queue"),"opencode-acceptance":e.querySelector("#quality-panel-opencode-acceptance")},v=S=>document.getElementById(`quality-badge-${S}`),h=null,b="overview",p=()=>{if(!h)return;i.innerHTML=Xb(h),c.textContent=`DUCKDB \xB7 ${d(h.totals?.rows)} \u7B46 \xB7 ${Me(h.scan_ms||0)}`;let S=v("overview");S&&(S.textContent=d(h.totals?.rows||0))},m=S=>{b=Do.has(S)?S:"overview",Lt("quality",b);for(let[C,J]of Object.entries(u))J&&(J.hidden=C!==b);b==="feedback"?c.textContent="USER FEEDBACK \xB7 \u4F7F\u7528\u8005\u56DE\u994B":b==="opencode-queue"?c.textContent="OPENCODE \xB7 \u6279\u6B21\u4EA4\u4ED8":b==="opencode-acceptance"?c.textContent="OPENCODE \xB7 \u5DE5\u4F5C\u9A57\u6536":b!=="overview"?c.textContent="QUESTION BANK \xB7 \u984C\u5EAB\u5DE5\u4F5C\u5340":h&&p()},y=t?null:Hd(u.feedback,{onStats:S=>{let C=v("feedback");C&&(C.textContent=d(S?.new||0))}});t||H.ragFeedbackStats().then(S=>{let C=v("feedback");C&&(C.textContent=d(S?.new||0))}).catch(()=>{});let _=Xd(e,{onNavigate:S=>m(S),onStats:S=>{let C=S||{},J=v("manage"),O=v("suite"),z=v("review");J&&(J.textContent=d(C.total||0)),O&&(O.textContent=d(C.benchmark_ready||0)),z&&(z.textContent=d(C.pending_review||0))}}),L=async()=>{if(!t)try{let S=await H.ragOpencodeSummary(),C=v("opencode"),J=v("opencode-acceptance");C&&(C.textContent=d(S?.requested||0)),J&&(J.textContent=d(S?.verifying||0))}catch{}},M=()=>{},w=t?null:Nd(u["opencode-queue"],{onStats:L,onOpenAcceptance:S=>M(S)}),D=t?null:Cd(u["opencode-acceptance"],{onStats:L});M=S=>{Q("opencode-acceptance"),S&&D?.openBatch(S)},t||L();let Q=S=>{if(m(S),S!=="overview"){if(t){let C=u[S];C&&(C.innerHTML=fa(S==="feedback"?"\u4F7F\u7528\u8005\u56DE\u994B\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650":"\u984C\u5EAB\u7BA1\u7406\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650",S==="feedback"?"\u5C55\u793A\u6A21\u5F0F\u53EF\u9001\u51FA\u56DE\u994B\uFF0C\u4F46\u4E0D\u80FD\u8B80\u53D6\u5176\u4ED6\u4EBA\u7684\u554F\u984C\u3001\u56DE\u7B54\u5FEB\u7167\u6216\u7559\u8A00\u3002":"\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u5B8C\u6574\u7684\u8CC7\u6599\u54C1\u8CEA\u7E3D\u89BD\uFF1B\u984C\u5EAB\u65B0\u589E\u3001\u7BA1\u7406\u3001Benchmark \u8207\u4EBA\u5DE5\u9A57\u6536\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));return}if(S==="feedback"){y?.show();return}if(S==="opencode-queue"){w?.show();return}if(S==="opencode-acceptance"){D?.show();return}_.show(S)}},N=S=>{if(S.detail?.route!=="quality")return;let C=String(S.detail?.tab||"");Do.has(C)&&Q(C)};window.addEventListener("judgment:subnav",N);let ne=async({cached:S=!1}={})=>{qe(o,!0,S?"\u6574\u7406\u4E2D\u2026":"\u6383\u63CF\u4E2D\u2026");try{h=await H.quality({cached:S}),n(h),p()}catch(C){i.innerHTML=`<div class="report-card">
        <div class="report-head">
          <div class="report-title-group">
            <div class="report-kicker">DUCKDB DATA QUALITY</div>
            <div class="report-title">\u8CC7\u6599\u54C1\u8CEA\u6383\u63CF\u5931\u6557</div>
            <div class="report-sub">\u8ACB\u6C42\u672A\u5B8C\u6210\uFF0C\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u8CC7\u6599\u3002</div>
          </div>
        </div>
        <div class="report-section">
          ${Fe({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u54C1\u8CEA\u7D71\u8A08",text:r(C.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
        </div>
      </div>`,c.textContent="DUCKDB \xB7 \u8B80\u53D6\u5931\u6557",q("\u8CC7\u6599\u54C1\u8CEA\u6383\u63CF\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger")}finally{qe(o,!1)}},ce=async()=>{b==="overview"?await ne():b==="feedback"?await y?.refresh():await _.refresh()};o.addEventListener("click",ce),i.addEventListener("click",S=>{!S.target.closest("[data-action='export-quality']")||!h||Vt(`judgment-quality-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(h,null,2),"application/json;charset=utf-8")});let ee=Zt("quality",Do);m(ee);let P=a();P&&(h=P,p());for(let S of l){if(!t){S.classList.remove("is-demo-locked"),delete S.dataset.demoLockTooltip;continue}if(S.dataset.navTab==="overview")continue;S.classList.add("is-demo-locked"),S.removeAttribute("title"),S.dataset.demoLockTooltip=S.dataset.navTab.startsWith("opencode")?"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B OpenCode \u6279\u6B21\u7BA1\u7406":S.dataset.navTab==="feedback"?"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u4F7F\u7528\u8005\u56DE\u994B\u6AA2\u8996":"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u984C\u5EAB\u7BA1\u7406";let C=S.querySelector(".badge");C&&(C.textContent="LOCK")}return ee!=="overview"&&Q(ee),await ne({cached:!0}),()=>{window.removeEventListener("judgment:subnav",N),y?.dispose(),w?.dispose(),D?.dispose(),_.destroy()}}var Uo={};ys(Uo,{render:()=>Cv});var Br={};ys(Br,{render:()=>Fo});var eu={query:"\u7DB2\u5740 ?api= \u53C3\u6578",storage:"\u700F\u89BD\u5668\u5132\u5B58\u503C",config:"config.js \u9810\u8A2D\u503C","file-default":"file:// \u9810\u8A2D\u503C","same-origin":"\u540C\u6E90\uFF08\u76EE\u524D\u7DB2\u57DF\uFF09"};function tu(e,t){let s=Array.isArray(t)?t:[];return`<div class="tests-model-group">
    <span class="tests-model-label">${r(e)}</span>
    <div class="tests-model-chips">${s.length?s.map(a=>`<span class="chip chip-mono">${r(a)}</span>`).join(""):'<span class="tests-model-empty">\u672A\u5075\u6E2C\u5230\u6A21\u578B</span>'}</div>
  </div>`}function ev(e){let t=e?.supports_chat,s=t===!0?"badge-ok":t===!1?"badge-danger":"badge-neutral",a=t===!0?"\u652F\u63F4 chat":t===!1?"\u4E0D\u652F\u63F4 chat":"\u672A\u6E2C\u8A66",n=(Array.isArray(e?.capabilities)?e.capabilities:[]).map(i=>`<span class="chip chip-mono">${r(i)}</span>`).join("");return`<div class="tests-llm-row">
    <div class="tests-llm-model">
      <strong class="mono">${r(e?.model||"\u2014")}</strong>
      <small>${r(e?.detail||"")}</small>
    </div>
    <div class="tests-llm-meta">
      <span class="badge ${s}">${a}</span>
      ${e?.tested_now?'<span class="badge badge-info">\u672C\u6B21\u65B0\u6E2C</span>':""}
      ${n}
      <span class="tests-llm-time">${e?.tested_at?`\u6E2C\u8A66\u65BC ${r(_e(e.tested_at))}`:"\u5C1A\u7121\u6E2C\u8A66\u7D00\u9304"}</span>
    </div>
  </div>`}function tv(e){let t=Array.isArray(e?.models)?e.models:[],s=e?.counts||{},a=Array.isArray(e?.failures)?e.failures:[];return{summary:e?`<span>llama-server <strong>${s.available??t.length}</strong> \u500B\u6A21\u578B</span>
      <span>\u652F\u63F4 chat <strong>${s.chat??0}</strong></span>
      <span>\u4E0D\u652F\u63F4 <strong>${s.unsupported??0}</strong></span>
      <span>\u672A\u6E2C\u8A66 <strong>${s.untested??0}</strong></span>
      <span>\u672C\u6B21\u65B0\u6E2C <strong>${(e.tested_now||[]).length}</strong></span>
      <span class="muted">${r(e.detail||"")}</span>`:"<span>\u6B63\u5728\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u2026</span>",list:t.length?t.map(ev).join(""):'<div class="tests-llm-empty">\u5C1A\u7121\u6A21\u578B\u8CC7\u6599\uFF1B\u8ACB\u78BA\u8A8D llama-server \u5DF2\u555F\u52D5\u4E26\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66\u3002</div>',failures:a.length?`<div class="tests-llm-failures">${a.map(i=>`<span><strong class="mono">${r(i.model||"\u2014")}</strong> ${r(i.detail||"\u6E2C\u8A66\u5931\u6557")}</span>`).join("")}</div>`:""}}function sv(e){let t=String(e?.status||"degraded"),s=t==="operational"?"badge-ok":t==="disabled"?"badge-neutral":"badge-danger",a=Array.isArray(e?.scores)?e.scores.slice(0,4):[],n=Array.isArray(e?.results)?e.results[0]:null;return`<div class="tests-llm-row">
    <div class="tests-llm-model">
      <strong class="mono">${r(`${e?.role||"reranker"} \xB7 ${e?.url||"\u2014"}`)}</strong>
      <small>${r(e?.actual_model||e?.model||"\u2014")}</small>
      ${n?`<div class="tests-rerank-result"><span class="mono">#${r(String(n.index))} \xB7 ${r(Number(n.score).toFixed(4))}</span><span>${r(n.document||"")}</span></div>`:""}
    </div>
    <div class="tests-llm-meta">
      <span class="badge ${s}">${r(t)}</span>
      ${e?.latency_ms!==null&&e?.latency_ms!==void 0?`<span class="mono">${r(String(e.latency_ms))} ms</span>`:""}
      ${e?.top_score!==null&&e?.top_score!==void 0?`<span class="chip chip-mono">top ${r(Number(e.top_score).toFixed(4))}</span>`:""}
      ${a.length?`<span class="chip chip-mono">${r(a.map(i=>Number(i).toFixed(4)).join(" / "))}</span>`:""}
      ${e?.selected_count?`<span class="chip chip-mono">\u9078\u7528 ${r(String(e.selected_count))} / ${r(String(e.candidate_count||0))}</span>`:""}
    </div>
  </div>`}function av(e){if(!e)return{summary:"<span>\u6B63\u5728\u8B80\u53D6 reranker \u72C0\u614B\u2026</span>",list:"",failures:""};let t=Array.isArray(e.providers)?e.providers:[],s=e.active||{},a=String(e.status||"degraded"),n=a==="operational"?"badge-ok":a==="not_configured"?"badge-neutral":"badge-danger",i=t.flatMap(o=>(o.errors||[]).map(c=>({model:o.url,detail:c})));return{summary:`<span>\u72C0\u614B <span class="badge ${n}">${r(a)}</span></span>
      <span>\u6A21\u578B <strong>${r(e.model||"\u2014")}</strong></span>
      <span>\u555F\u7528 <strong>${e.enabled?"true":"false"}</strong></span>
      ${s.url?`<span>\u4F5C\u7528\u4E2D <strong class="mono">${r(s.url)}</strong></span>`:""}
      <span class="muted">${r(e.detail||"")}</span>`,list:t.length?t.map(sv).join(""):'<div class="tests-llm-empty">\u6C92\u6709\u8A2D\u5B9A RERANK_URL\uFF1B\u8ACB\u8A2D\u5B9A primary \u6216 fallback reranker\u3002</div>',failures:i.length?`<div class="tests-llm-failures">${i.map(o=>`<span><strong class="mono">${r(o.model||"\u2014")}</strong> ${r(o.detail||"\u6E2C\u8A66\u5931\u6557")}</span>`).join("")}</div>`:""}}function nv(e,t,s){return JSON.stringify({selected:s,runs:(t||[]).map(a=>`${a.run_id}:${a.status}`),run:e?{run_id:e.run_id,status:e.status,progress:e.progress,total_ms:e.total_ms,steps:(e.steps||[]).map(a=>`${a.stage}:${a.model}:${a.status}:${a.progress}:${a.duration_ms}`)}:null})}async function Fo(e,t,{embedded:s=!1}={}){let a=!1,n=!1,i={embedding:[],llm:[]},o=!1,c=null,l=!1,u=null,v=!1,h=null,b=[],p="",m=null,y="",_=`<div class="page-actions">
      <span class="badge badge-neutral badge-mono" id="tests-mode-badge">\u8B80\u53D6\u4E2D</span>
      <button class="btn btn-secondary" type="button" id="tests-refresh">
        ${g("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
      </button>
    </div>`,L=s?`<div class="tests-embed-head">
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
    </div>`;e.innerHTML=`<section class="${s?"tests-page tests-page-embedded":"page tests-page"}">
    ${L}

    <div class="tests-grid">
      <section class="card tests-card tests-api-card" aria-labelledby="tests-api-title">
        <form class="api-dialog-form tests-api-form" id="tests-api-form" novalidate>
          <div class="api-dialog-head">
            <span class="api-dialog-icon" aria-hidden="true">${g("link",17)}</span>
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
              ${g("activity",14)}<span>\u6E2C\u8A66\u9023\u7DDA</span>
            </button>
            <span class="grow"></span>
            <button class="btn btn-ghost btn-sm" type="button" id="tests-api-reset">\u6062\u5FA9\u9810\u8A2D</button>
            <button class="btn btn-primary btn-sm" type="submit" id="tests-api-save">
              ${g("check",14)}<span>\u5132\u5B58\u4E26\u91CD\u65B0\u8F09\u5165</span>
            </button>
          </div>
        </form>
      </section>

      <section class="card tests-card" aria-labelledby="tests-mode-title">
        <div class="tests-card-head">
          <span class="tests-card-icon">${g("terminal",16)}</span>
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
            ${g("sparkles",13)}<span>\u524D\u5F80 RAG \u63D0\u554F</span>
          </a>
          <a class="btn btn-secondary btn-sm" href="#/performance">
            ${g("activity",13)}<span>\u6548\u80FD Flow</span>
          </a>
        </div>
        <div class="tests-status" id="tests-mode-status" role="status"></div>
      </section>
    </div>

    <section class="card tests-card tests-llm-card" aria-labelledby="tests-llm-title">
      <div class="tests-card-head">
        <span class="tests-card-icon">${g("brain",16)}</span>
        <div>
          <div class="tests-card-title" id="tests-llm-title">LLM \u670D\u52D9\u6E2C\u8A66</div>
          <div class="tests-card-copy">\u6AA2\u67E5 llama-server \u4E0A\u6BCF\u500B\u6A21\u578B\u662F\u5426\u652F\u63F4 chat\uFF0C\u4E26\u628A\u7D50\u679C\u5BEB\u5165\u80FD\u529B\u6E05\u55AE\uFF1B\u5DF2\u6709\u6E2C\u8A66\u7D00\u9304\u7684\u6A21\u578B\u4E0D\u6703\u91CD\u6E2C\u3002LLM \u6548\u80FD\u8A55\u4F30\u53EA\u6703\u7D0D\u5165\u652F\u63F4 chat \u7684\u6A21\u578B\u3002</div>
        </div>
      </div>
      <div class="tests-llm-head">
        <div class="tests-llm-summary" id="tests-llm-summary">\u6B63\u5728\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u2026</div>
        <button class="btn btn-primary btn-sm" type="button" id="tests-llm-test">
          ${g("activity",14)}<span>\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66</span>
        </button>
      </div>
      <div class="tests-llm-list" id="tests-llm-list"></div>
      <div id="tests-llm-failures"></div>
      <div class="tests-status" id="tests-llm-status" role="status"></div>
    </section>

    <section class="card tests-card tests-llm-card" aria-labelledby="tests-rerank-title">
      <div class="tests-card-head">
        <span class="tests-card-icon">${g("filter",16)}</span>
        <div>
          <div class="tests-card-title" id="tests-rerank-title">Reranker \u670D\u52D9\u6E2C\u8A66</div>
          <div class="tests-card-copy">\u6AA2\u67E5 RAG_RERANK_ENABLED\u3001primary\uFF0Ffallback reranker \u5065\u5EB7\u72C0\u614B\uFF0C\u4E26\u4EE5\u5BE6\u969B rerank \u8ACB\u6C42\u9A57\u8B49\u6A21\u578B\u8207\u5206\u6578\u3002\u6E2C\u8A66\u4E0D\u6703\u4FEE\u6539\u7D22\u5F15\u6216\u9078\u53D6\u7D50\u679C\u3002</div>
        </div>
      </div>
      <div class="tests-llm-head">
        <div class="tests-llm-summary" id="tests-rerank-summary">\u6B63\u5728\u8B80\u53D6 reranker \u72C0\u614B\u2026</div>
        <button class="btn btn-primary btn-sm" type="button" id="tests-rerank-test">
          ${g("activity",14)}<span>\u57F7\u884C Reranker \u670D\u52D9\u6E2C\u8A66</span>
        </button>
      </div>
      <div class="tests-llm-list" id="tests-rerank-list"></div>
      <div id="tests-rerank-failures"></div>
      <div class="tests-status" id="tests-rerank-status" role="status"></div>
    </section>

    <div id="tests-flow"></div>
  </section>`;let M=e.querySelector("#tests-mode-badge"),w=e.querySelector("#tests-mode-toggle"),D=e.querySelector("#tests-mode-summary"),Q=e.querySelector("#tests-mode-models"),N=e.querySelector("#tests-mode-status"),ne=e.querySelector("#tests-api-form"),ce=e.querySelector("#tests-api-input"),ee=e.querySelector("#tests-admin-token-input"),P=e.querySelector("#tests-api-preview"),S=e.querySelector("#tests-api-status"),C=e.querySelector("#tests-api-note"),J=e.querySelector("#tests-api-test"),O=e.querySelector("#tests-api-reset"),z=e.querySelector("#tests-api-save"),oe=e.querySelector("#tests-refresh"),le=e.querySelector("#tests-flow"),B=e.querySelector("#tests-llm-summary"),be=e.querySelector("#tests-llm-list"),ue=e.querySelector("#tests-llm-failures"),Ee=e.querySelector("#tests-llm-status"),Ie=e.querySelector("#tests-llm-test"),Ne=e.querySelector("#tests-rerank-summary"),Ue=e.querySelector("#tests-rerank-list"),ke=e.querySelector("#tests-rerank-failures"),k=e.querySelector("#tests-rerank-status"),A=e.querySelector("#tests-rerank-test");ee&&(ee.value=On());let E=($e,Te,Ge="")=>{$e&&($e.textContent=Te,$e.className=`tests-status${Ge?` is-${Ge}`:""}`)},K=($e,Te="")=>{S&&(S.textContent=$e,S.className=`api-dialog-status${Te?` is-${Te}`:""}`)},pe=()=>us()==="query",re=()=>{let $e=Ps(ce.value);return $e||(window.location.protocol==="file:"?ai:"")},R=()=>{let $e=re(),Te=ws(),Ge=eu[us()]||us()||"\u540C\u6E90";P.innerHTML=`\u76EE\u524D\u751F\u6548\uFF1A<strong>${r(Vs(Te))}</strong>${Te?`\uFF08${r(Ge)}\uFF09`:""}<br />\u6B64\u4F4D\u5740\u7684\u5065\u5EB7\u6AA2\u67E5\uFF1A${r(qt("/api/health",$e))}`},F=()=>{let $e=us(),Te=`\u76EE\u524D\u4F86\u6E90\uFF1A${eu[$e]||$e||"\u540C\u6E90"}\u3002\u512A\u5148\u9806\u5E8F\u70BA ?api= \u2192 \u700F\u89BD\u5668\u5132\u5B58\u503C \u2192 config.js \u2192 \u540C\u6E90\u3002`,Ge="";$e==="query"?(Ge="is-warn",Te="\u6B64\u9801\u7531\u7DB2\u5740\u7684 ?api= \u53C3\u6578\u6307\u5B9A\u5F8C\u7AEF\u4F4D\u5740\uFF0C\u5177\u6709\u6700\u9AD8\u512A\u5148\u9806\u5E8F\u3002\u5132\u5B58\u6216\u6062\u5FA9\u9810\u8A2D\u5728\u6B64\u9801\u4E0D\u6703\u751F\u6548\uFF1B\u8ACB\u5148\u79FB\u9664\u7DB2\u5740\u4E2D\u7684 api \u53C3\u6578\u3002"):Pn()?(Ge="is-warn",Te="\u6B64\u9801\u4E0D\u662F\u5F9E localhost \u958B\u555F\uFF0C\u4E14\u5C1A\u672A\u8A2D\u5B9A\u5F8C\u7AEF API\u3002\u8ACB\u586B\u5165 cloudflared \u7684 https:// \u4F4D\u5740\uFF0C\u6216\u90E8\u7F72\u6642\u5728 config.js \u6307\u5B9A apiBase\uFF1BHTTP \u4F4D\u5740\u6703\u88AB HTTPS \u9801\u9762\u963B\u64CB\u3002"):($e==="file-default"||window.location.protocol==="file:")&&(Te="\u4EE5 file:// \u76F4\u63A5\u958B\u555F\u6642\uFF0C\u9810\u8A2D\u9023\u5230 http://127.0.0.1:9200\u3002\u82E5\u5F8C\u7AEF\u4F7F\u7528\u5176\u4ED6\u9023\u63A5\u57E0\uFF0C\u8ACB\u5728\u6B64\u4FEE\u6539\u4E26\u5132\u5B58\u3002"),Te+=(ee?.value||On()).trim()?" \u7BA1\u7406\u6B0A\u6756\uFF1A\u5DF2\u8A2D\u5B9A\uFF0C\u6703\u9001\u5F80\u76EE\u524D\u8A2D\u5B9A\u7684 API Base\u3002":" \u7BA1\u7406\u6B0A\u6756\uFF1A\u672A\u8A2D\u5B9A\uFF1B\u672C\u6A5F loopback \u53EF\u76F4\u63A5\u4F7F\u7528\uFF0C\u9060\u7AEF\u7BA1\u7406 API \u6703\u88AB\u62D2\u7D55\u3002",C.textContent=Te,C.className=`api-dialog-note${Ge?` ${Ge}`:""}`;let He=$e==="query";z.disabled=He,O.disabled=He,ce.readOnly=He},G=()=>{if(!ni(ce.value))return K("API \u4F4D\u5740\u683C\u5F0F\u4E0D\u6B63\u78BA\uFF0C\u8ACB\u8F38\u5165 http:// \u6216 https:// \u958B\u982D\u7684\u7DB2\u5740\u3002","error"),ce.focus(),null;let $e=re();return window.location.protocol==="https:"&&/^http:\/\//i.test($e)&&!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test($e)?(K("HTTPS \u9801\u9762\u7121\u6CD5\u9023\u7DDA\u5230 HTTP API\uFF08mixed content\uFF09\u3002\u8ACB\u6539\u7528 cloudflared \u63D0\u4F9B\u7684 https:// \u4F4D\u5740\u3002","error"),ce.focus(),null):$e},se=()=>{ce.value=ws(),R(),F(),K("\u53EF\u5148\u6E2C\u8A66\u9023\u7DDA\uFF0C\u5132\u5B58\u5F8C\u9801\u9762\u6703\u91CD\u65B0\u8F09\u5165\u3002")},Y=()=>{let $e=Array.isArray(i.embedding)?i.embedding.length:0,Te=Array.isArray(i.llm)?i.llm.length:0;if(M&&(M.textContent=o?"\u5207\u63DB\u4E2D\u2026":n?"\u6E2C\u8A66\u6A21\u5F0F ON":"\u6E2C\u8A66\u6A21\u5F0F OFF",M.className=`badge badge-mono ${o?"badge-info":n?"badge-warn":"badge-neutral"}`),w){w.disabled=o,w.classList.toggle("is-on",n),w.classList.toggle("is-off",!n&&!o),w.classList.toggle("is-busy",o),w.setAttribute("aria-checked",n?"true":"false"),w.setAttribute("aria-busy",o?"true":"false"),w.setAttribute("aria-label",o?"\u6B63\u5728\u5207\u63DB\u6E2C\u8A66\u6A21\u5F0F":n?"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF0C\u9EDE\u64CA\u95DC\u9589":"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\uFF0C\u9EDE\u64CA\u958B\u555F"),w.title=o?"\u6B63\u5728\u5207\u63DB\u6E2C\u8A66\u6A21\u5F0F\u2026":n?"\u6E2C\u8A66\u6A21\u5F0F ON \xB7 \u9EDE\u64CA\u95DC\u9589":"\u6E2C\u8A66\u6A21\u5F0F OFF \xB7 \u9EDE\u64CA\u958B\u555F";let Ge=w.querySelector(".header-power-label");Ge&&(Ge.textContent=o?"\u2026":n?"ON":"OFF")}D&&(D.textContent=n?`\u6BCF\u6B21\u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C ${$e} \u500B embedding \u8207 ${Te} \u500B LLM \u6A21\u578B\u3002`:"\u76EE\u524D\u4F7F\u7528\u5FEB\u901F\u6A21\u5F0F\uFF1A\u55AE\u4E00 embedding \u8207 LLM\u3002"),Q&&(Q.innerHTML=tu("Embedding",i.embedding)+tu("LLM",i.llm))},W=async()=>{try{let $e=await H.testMode();if(a)return;n=!!$e.enabled,i=$e.models||{embedding:[],llm:[]},E(N,"")}catch($e){if(a)return;n=!1,i={embedding:[],llm:[]},E(N,$e.message||"\u7121\u6CD5\u8B80\u53D6\u6E2C\u8A66\u6A21\u5F0F\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u7AEF API\u3002","error")}a||Y()},ve=async()=>{if(o)return;let $e=!n;o=!0,Y(),E(N,$e?"\u6B63\u5728\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\u2026":"\u6B63\u5728\u95DC\u9589\u6E2C\u8A66\u6A21\u5F0F\u2026");try{let Te=await H.setTestMode($e);if(a)return;n=!!Te.enabled,i=Te.models||{embedding:[],llm:[]},window.dispatchEvent(new CustomEvent("judgment:test-mode",{detail:{enabled:n,models:i}}));let Ge=i.embedding?.length||0,He=i.llm?.length||0;E(N,n?`\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF1A\u4E0B\u6B21 RAG \u63D0\u554F\u6703\u57F7\u884C ${Ge} \u500B embedding \u8207 ${He} \u500B LLM \u6A21\u578B\u3002`:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002","ok"),q(n?`\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF1A${Ge} \u500B embedding\u3001${He} \u500B LLM\u3002`:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002",n?"ok":"info",6e3),await it()}catch(Te){a||(E(N,Te.message||"\u6E2C\u8A66\u6A21\u5F0F\u5207\u63DB\u5931\u6557\u3002","error"),q(Te.message||"\u6E2C\u8A66\u6A21\u5F0F\u5207\u63DB\u5931\u6557\u3002","danger",6e3))}finally{o=!1,a||Y()}},ge=()=>{let $e=tv(c);if(B&&(B.innerHTML=$e.summary),be&&(be.innerHTML=$e.list),ue&&(ue.innerHTML=$e.failures),Ie){Ie.disabled=l,Ie.setAttribute("aria-busy",l?"true":"false");let Te=Ie.querySelector("span");Te&&(Te.textContent=l?"\u6E2C\u8A66\u4E2D\u2026":"\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66")}},Ve=async()=>{try{let $e=await H.llmModels();if(a)return;c=$e,E(Ee,"")}catch($e){if(a)return;c=null,E(Ee,$e.message||"\u7121\u6CD5\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u3002","error")}a||ge()},nt=async()=>{if(!l){l=!0,ge(),E(Ee,"\u6B63\u5728\u6AA2\u67E5 llama-server \u6A21\u578B\u8207 chat \u80FD\u529B\u2026");try{let $e=await H.testLlmModels();if(a)return;c=$e;let Te=$e.tested_now?.length||0,Ge=$e.chat_models?.length||0,He=$e.failures?.length||0;E(Ee,`${Te?`\u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF1A\u672C\u6B21\u65B0\u6E2C ${Te} \u500B\u6A21\u578B`:"\u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF1A\u6C92\u6709\u65B0\u6A21\u578B"}\uFF0C\u76EE\u524D ${Ge} \u500B\u6A21\u578B\u652F\u63F4 chat${He?`\uFF1B${He} \u500B\u6A21\u578B\u66AB\u6642\u7121\u6CD5\u5224\u5B9A\uFF0C\u4E0B\u6B21\u6703\u91CD\u8A66`:""}\u3002`,He?"warn":"ok"),q(Te?`LLM \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF0C\u65B0\u589E ${Te} \u7B46\u80FD\u529B\u7D00\u9304\u3002`:"LLM \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF0C\u6C92\u6709\u65B0\u6A21\u578B\u9700\u8981\u6E2C\u8A66\u3002",He?"warn":"ok",5e3),await W()}catch($e){a||(E(Ee,$e.message||"LLM \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","error"),q($e.message||"LLM \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","danger",6e3))}finally{l=!1,a||ge()}}},tt=()=>{let $e=av(u);if(Ne&&(Ne.innerHTML=$e.summary),Ue&&(Ue.innerHTML=$e.list),ke&&(ke.innerHTML=$e.failures),A){A.disabled=v,A.setAttribute("aria-busy",v?"true":"false");let Te=A.querySelector("span");Te&&(Te.textContent=v?"\u6E2C\u8A66\u4E2D\u2026":"\u57F7\u884C Reranker \u670D\u52D9\u6E2C\u8A66")}},yt=async()=>{try{let $e=await H.rerankStatus();if(a)return;u=$e,E(k,"")}catch($e){if(a)return;u=null,E(k,$e.message||"\u7121\u6CD5\u8B80\u53D6 reranker \u72C0\u614B\u3002","error")}a||tt()},he=async()=>{if(!v){v=!0,tt(),E(k,"\u6B63\u5728\u5C0D primary\uFF0Ffallback reranker \u57F7\u884C\u5BE6\u969B rerank \u6E2C\u8A66\u2026");try{let $e=await H.testReranker();if(a)return;u=$e;let Te=Array.isArray($e.providers)?$e.providers:[],Ge=Te.filter(Ut=>Ut.status==="operational").length,He=Te.reduce((Ut,wt)=>Ut+(Array.isArray(wt.errors)?wt.errors.length:0),0);E(k,He?`Reranker \u6E2C\u8A66\u5B8C\u6210\uFF1A${Ge} \u500B\u7AEF\u9EDE\u53EF\u7528\uFF0C${He} \u500B\u932F\u8AA4\uFF1B\u8A73\u7D30\u5206\u6578\u5DF2\u5217\u5728\u4E0A\u65B9\u3002`:`Reranker \u6E2C\u8A66\u5B8C\u6210\uFF1A${Ge} \u500B\u7AEF\u9EDE\u53EF\u7528\uFF0C\u6A21\u578B ${$e.model||"\u2014"}\u3002`,He?"warn":"ok"),q(He?"Reranker \u90E8\u5206\u7AEF\u9EDE\u5931\u6557\uFF0C\u8ACB\u67E5\u770B\u6E2C\u8A66\u7D50\u679C\u3002":"Reranker \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\u3002",He?"warn":"ok",5e3)}catch($e){a||(E(k,$e.message||"Reranker \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","error"),q($e.message||"Reranker \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","danger",6e3))}finally{v=!1,a||tt()}}},We=()=>{if(!le)return;let $e=nv(h,b,p);$e!==y&&(y=$e,le.innerHTML=Ba(h,b,p))},lt=async()=>{try{let $e=await H.testRuns(30);if(a)return;b=Array.isArray($e.runs)?$e.runs:[]}catch{if(a)return;b=[]}},it=async($e=null)=>{try{let Te=$e||(p?await H.testRun(p):await H.testRunCurrent());if(a)return;h=Te.run||null,!p&&h&&h.status!=="running"&&!b.some(Ge=>Ge.run_id===h.run_id)&&await lt()}catch{if(a)return;h=null}a||We()};ce?.addEventListener("input",()=>{R(),K("\u5C1A\u672A\u6E2C\u8A66\u6B64\u4F4D\u5740\u3002")}),ee?.addEventListener("input",()=>{F()}),J?.addEventListener("click",async()=>{let $e=G();if($e!==null){qe(J,!0,"\u6E2C\u8A66\u4E2D\u2026"),K(`\u6B63\u5728\u9023\u7DDA\u5230 ${Vs($e)||"\u540C\u6E90"}\u2026`);try{let Te=await ic($e);if(a)return;K(`\u9023\u7DDA\u6210\u529F \xB7 v${Te.version} \xB7 ${Te.duration_ms} ms \xB7 GET ${qt("/api/health",$e)}`,"ok")}catch(Te){a||K(Te.message||"\u9023\u7DDA\u6E2C\u8A66\u5931\u6557\u3002","error")}finally{a||qe(J,!1)}}}),ne?.addEventListener("submit",$e=>{if($e.preventDefault(),pe())return;let Te=G();Te!==null&&(ci(Te),Dn(ee?.value||""),q(`\u5F8C\u7AEF API \u5DF2\u8A2D\u70BA ${Vs(Te)}\uFF0C\u91CD\u65B0\u8F09\u5165\u4E2D\u2026`,"ok",1600),window.setTimeout(()=>window.location.reload(),120))}),O?.addEventListener("click",()=>{pe()||(ci(""),q("\u5DF2\u6E05\u9664\u700F\u89BD\u5668\u5132\u5B58\u7684 API \u4F4D\u5740\uFF0C\u91CD\u65B0\u8F09\u5165\u4E2D\u2026","info",1600),window.setTimeout(()=>window.location.reload(),120))}),w?.addEventListener("click",ve),Ie?.addEventListener("click",nt),A?.addEventListener("click",he),le?.addEventListener("change",async $e=>{$e.target.id==="test-run-select"&&(p=String($e.target.value||""),await it())}),le?.addEventListener("click",async $e=>{$e.target.closest("#test-flow-refresh")&&(p="",await lt(),await it())}),oe?.addEventListener("click",async()=>{qe(oe,!0,"\u66F4\u65B0\u4E2D\u2026"),se(),await Promise.allSettled([W(),lt(),Ve(),yt()]),a||await it(),a||(qe(oe,!1),q("\u7CFB\u7D71\u6E2C\u8A66\u72C0\u614B\u5DF2\u66F4\u65B0\u3002","ok",2200))});let dt=$e=>{n=!!$e.detail?.enabled,i=$e.detail?.models||{embedding:[],llm:[]},Y()};return window.addEventListener("judgment:test-mode",dt),se(),Y(),ge(),tt(),await Promise.allSettled([W(),lt(),Ve(),yt()]),await it(),m=Bt("test-runs",async($e,Te)=>{a||document.hidden||p||await it(Te?.snapshot||null)}),!s&&typeof t?.setTitle=="function"&&t.setTitle(Jt),()=>{a=!0,m&&m(),window.removeEventListener("judgment:test-mode",dt)}}var su={frontend:"browser",backend:"server",database:"database",storage:"layers",vector:"cube",ai:"brain",default:"cpu"};var ou={query:"\u7DB2\u5740 ?api= \u53C3\u6578",storage:"\u700F\u89BD\u5668\u5132\u5B58\u503C",config:"config.js \u9810\u8A2D\u503C","file-default":"file:// \u9810\u8A2D\u503C","same-origin":"\u540C\u6E90"},Ho=new Set,au="judgment.status.payload.v1",cu=new Set(["tests","resources","local-model","api"]),zo=[{id:"overview",label:"\u670D\u52D9\u7E3D\u89BD",hint:"\u5065\u5EB7\u72C0\u614B\u8207\u8CC7\u6599\u91CF",icon:"activity"},{id:"tests",label:"\u7CFB\u7D71\u6E2C\u8A66",hint:"API\u3001\u6E2C\u8A66\u6A21\u5F0F\u8207\u6A21\u578B Flow",icon:"terminal"},{id:"resources",label:"\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528",hint:"CPU\u3001RAM\u3001Docker\u3001\u786C\u789F",icon:"cpu"},{id:"local-model",label:"Model Provider",hint:"llama-server \u4E3B\u6A5F\u8207\u6A21\u578B",icon:"server"},{id:"architecture",label:"\u524D\u5F8C\u7AEF\u67B6\u69CB",hint:"Client \u2192 API \u2192 Pipeline \u2192 Data",icon:"layers"},{id:"data",label:"\u8CC7\u6599\u7248\u672C",hint:"Parquet \u8207 PostgreSQL",icon:"database"},{id:"api",label:"API \u7AEF\u9EDE",hint:"REST \u8207 OpenAPI",icon:"terminal"},{id:"runs",label:"\u6700\u8FD1\u4E0B\u8F09",hint:"\u6CD5\u898F\uFF0F\u547D\u4EE4\u57F7\u884C\u7D00\u9304",icon:"history"}],Sn=[{id:"system",label:"\u7CFB\u7D71\u8207\u5373\u6642\u72C0\u614B",icon:"activity",prefixes:["/api/health","/api/status","/api/system-usage","/api/events/stream","/api/processing/events/status","/api/docs","/api/openapi.json"]},{id:"processing",label:"\u8CC7\u6599\u8655\u7406\u8207\u66F4\u65B0",icon:"database",prefixes:["/api/processing","/api/judgment-download","/api/updates","/api/courts","/api/law-versions"]},{id:"data",label:"\u67E5\u8A62\u8207\u8CC7\u6599",icon:"search",prefixes:["/api/query","/api/data","/api/judgment","/api/law","/api/schema","/api/catalog","/api/judgment-stats","/api/quality"]},{id:"rag",label:"RAG \u554F\u7B54",icon:"message",prefixes:["/api/rag"]},{id:"index",label:"\u7248\u672C\u8207\u7D22\u5F15",icon:"layers",prefixes:["/api/index-versions","/api/index-alias","/api/versioning"]},{id:"models",label:"\u6A21\u578B\u8207\u670D\u52D9",icon:"brain",prefixes:["/api/ollama","/api/llm","/api/rerank","/api/test-mode"]},{id:"tests",label:"\u6E2C\u8A66\u8207\u6548\u80FD",icon:"activity",prefixes:["/api/test-runs","/api/performance"]},{id:"question-bank",label:"\u984C\u5EAB",icon:"file",prefixes:["/api/question-bank"]},{id:"benchmark",label:"Benchmark",icon:"grid",prefixes:["/api/benchmark"]},{id:"other",label:"\u5176\u4ED6",icon:"terminal",prefixes:[]}];function rv(e){return e==="operational"?{label:"\u6838\u5FC3\u670D\u52D9\u6B63\u5E38",tone:"ok",headline:"\u6838\u5FC3\u8CC7\u6599\u7BA1\u7DDA\u904B\u4F5C\u4E2D",copy:"FastAPI\u3001PostgreSQL \u8207 Parquet \u5747\u53EF\u5B58\u53D6\u3002Qdrant\u3001Embedding \u8207 LLM \u6703\u5373\u6642\u6AA2\u67E5\uFF1B\u672A\u8A2D\u5B9A\u6216\u964D\u7D1A\u6642\u4E0D\u5F71\u97FF\u8CC7\u6599\u700F\u89BD\u8207\u67E5\u8A62\u5831\u8868\u3002"}:e==="degraded"?{label:"\u90E8\u5206\u670D\u52D9\u964D\u7D1A",tone:"warn",headline:"\u90E8\u5206\u670D\u52D9\u9700\u8981\u8A2D\u5B9A\u6216\u4FEE\u5FA9",copy:"\u6838\u5FC3\u8CC7\u6599\u670D\u52D9\u76EE\u524D\u672A\u5B8C\u5168\u53EF\u7528\u3002\u8ACB\u67E5\u770B\u4E0B\u65B9\u670D\u52D9\u5361\u7247\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u7684\u57F7\u884C\u7D00\u9304\uFF0C\u78BA\u8A8D PostgreSQL\u3001Parquet \u6216\u5916\u90E8\u670D\u52D9\u72C0\u614B\u3002"}:{label:ps(e).label,tone:ps(e).tone,headline:"\u76EE\u524D\u7121\u6CD5\u78BA\u8A8D\u7CFB\u7D71\u72C0\u614B",copy:"\u72C0\u614B API \u56DE\u50B3\u4E86\u975E\u9810\u671F\u7D50\u679C\u3002\u8ACB\u91CD\u65B0\u6574\u7406\uFF0C\u6216\u76F4\u63A5\u6AA2\u67E5 FastAPI \u670D\u52D9\u65E5\u8A8C\u3002"}}function iv(e){let t=ps(e.status),s=su[e.kind]||su.default,a=e.latency_ms===null||e.latency_ms===void 0?"":`<span class="service-latency">${d(e.latency_ms)} ms</span>`;return`<article class="service-card">
    <div class="service-top">
      <span class="service-icon">${g(s,14)}</span>
      <span class="service-name" title="${r(e.name)}">${r(e.name)}</span>
      <span class="service-kind">${r(e.kind||"")}</span>
    </div>
    <div class="service-status">
      <span class="status-dot ${t.tone==="ok"?"is-ok":t.tone==="warn"?"is-warn":t.tone==="danger"?"is-danger":"is-idle"}" aria-hidden="true"></span>
      ${r(t.label)}
      ${a}
    </div>
    <p class="service-detail" title="${r(e.detail||"")}">${r(e.detail||"")}</p>
  </article>`}function ov(e,t){let s=typeof e=="string"?{label:e}:e||{},a=String(s.label||"\u2014"),n=s.service?t.find(c=>c.id===s.service):null,i=n?n.status==="operational":a==="IndexedDB"?zc():!0,o=[s.detail||"",n?`\u72C0\u614B\uFF1A${ps(n.status).label}`:""].filter(Boolean).join(" \xB7 ");return`<div class="arch-node ${i?"":"is-muted"}" title="${r(o||(i?a:"\u5C1A\u672A\u8A2D\u5B9A\u6216\u5C1A\u672A\u63A5\u5165"))}">
    <strong>${r(a)}</strong>
    ${s.detail?`<span class="arch-node-detail">${r(s.detail)}</span>`:""}
  </div>`}function cv(e,t,s=!1){let a=e?.layers||[];if(!a.length)return'<div class="report-empty-inline">\u72C0\u614B API \u672A\u63D0\u4F9B\u67B6\u69CB\u8CC7\u6599\u3002</div>';let n=a.map(o=>{let c=(o.nodes||[]).map(l=>ov(l,t)).join("");return`<div class="arch-layer">
      <div class="arch-layer-label">${r(o.label||o.id)}</div>
      <div class="arch-nodes">${c}</div>
    </div>`}),i=[];return n.forEach((o,c)=>{c&&i.push(`<div class="arch-arrow" aria-hidden="true">${g("arrowRight",15)}</div>`),i.push(o)}),`<div class="arch-flow">${i.join("")}</div>
    <div class="arch-legend">
      <span><i class="legend-key is-live"></i>\u5DF2\u63A5\u5165\u4E14\u72C0\u614B\u6B63\u5E38</span>
      <span><i class="legend-key is-off"></i>\u5C1A\u672A\u8A2D\u5B9A\u6216\u5C1A\u672A\u63A5\u5165</span>
      <span>${g("info",12)} \u7BC0\u9EDE\u72C0\u614B\u4F86\u81EA\u4E3B\u670D\u52D9\u5065\u5EB7\u6AA2\u67E5</span>
    </div>
    ${lv(s)}`}function lv(e=!1){return`<figure class="arch-diagram">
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
  </figure>`}function lu(e){let t=String(e||""),s=a=>t===a||t.startsWith(`${a}/`);for(let a of Sn)if(a.prefixes.some(s))return a;return Sn[Sn.length-1]}function dv(e){return`is-${String(e||"get").toLowerCase()}`}function uv(e){return`<div class="endpoint-row${e.deprecated?" is-deprecated":""}">
    <span class="endpoint-method ${dv(e.method)}">${r(e.method||"GET")}</span>
    <span class="endpoint-path" title="${r(e.path||"")}">${r(e.path||"")}</span>
    <span class="endpoint-label">${r(e.label||"")}</span>
  </div>`}function pv(e){if(!Array.isArray(e)||!e.length)return'<div class="report-empty-inline">\u6C92\u6709\u7AEF\u9EDE\u8CC7\u8A0A\u3002</div>';let t=new Map(Sn.map(s=>[s.id,{group:s,endpoints:[]}]));for(let s of e){let a=lu(s.path),n=t.get(a.id);n&&n.endpoints.push(s)}return`<div class="api-endpoint-groups">${Sn.map(s=>{let n=t.get(s.id)?.endpoints||[];return n.length?(n.sort((i,o)=>String(i.path).localeCompare(String(o.path))||String(i.method).localeCompare(String(o.method))),`<section class="card api-endpoint-group">
        <div class="side-card-head">
          <span class="side-card-title">${g(s.icon,14)}${r(s.label)}</span>
          <span class="badge badge-neutral badge-mono">${d(n.length)}</span>
        </div>
        <div class="endpoint-list">${n.map(uv).join("")}</div>
      </section>`):""}).join("")}</div>`}function Hs(e,t){return`<div class="detail-row">
    <span class="detail-label">${r(e)}</span>
    <span class="detail-value">${t}</span>
  </div>`}function Ze(e,t,{mono:s=!1,wide:a=!1}={}){return`<div class="data-version-fact${a?" is-wide":""}">
    <span>${r(e)}</span>
    <strong class="${s?"mono":""}">${r(String(t??"\u2014"))}</strong>
  </div>`}function nu(e,t,s,a=""){let n=t==null?null:Math.max(0,Math.min(100,Number(t)||0));return`<div class="data-version-coverage ${a}">
    <div class="data-version-coverage-head">
      <span>${r(e)}</span>
      <strong>${Fr(n)}</strong>
    </div>
    <div class="data-version-coverage-track"><span style="width:${n===null?0:n.toFixed(1)}%"></span></div>
    <div class="data-version-coverage-foot">${r(s)}</div>
  </div>`}function mv(e){if(!Array.isArray(e)||!e.length)return pt({iconName:"history",title:"\u5C1A\u7121\u4E0B\u8F09\u57F7\u884C\u7D00\u9304",text:"\u57F7\u884C judgment-law-download \u5F8C\uFF0C\u6210\u529F\u3001\u7121\u8B8A\u66F4\u8207\u5931\u6557\u7684\u7D50\u679C\u6703\u51FA\u73FE\u5728\u9019\u88E1\u3002"});let t=[{key:"id",label:"Run",type:"number"},{key:"source_type",label:"\u985E\u578B",type:"source"},{key:"status",label:"\u72C0\u614B",type:"status"},{key:"started_at",label:"\u958B\u59CB\u6642\u9593",type:"datetime"},{key:"duration_ms",label:"\u8017\u6642",type:"duration"},{key:"law_count",label:"\u6CD5\u898F",type:"number"},{key:"article_count",label:"\u689D\u6587",type:"number"},{key:"error_message",label:"\u932F\u8AA4",type:"longtext"}];return`<div class="table-wrap" style="border-top:0;max-height:340px">
    <table class="data-table runs-table">
      <thead><tr>${t.map(s=>`<th scope="col">${r(s.label)}</th>`).join("")}</tr></thead>
      <tbody>
        ${e.map(s=>`<tr>${t.map(a=>`<td>${zn(s[a.key],a.type)}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>
  </div>`}function gv(e){let t=e.data||{},s=Array.isArray(e.services)?e.services:[],a=new Map(s.map(y=>[y.id,y])),n=a.get("qdrant"),i=a.get("embedding"),o=a.get("rag"),c=a.get("llm"),l=Number(t.judgment_indexed_count||0),u=Number(t.judgment_count||0),v=u?(l/u*100).toFixed(1):"0.0",h=t.judgment_vector_points===null||t.judgment_vector_points===void 0?"\u2014":d(t.judgment_vector_points),b=Number(t.judgment_index_remaining||0),p=o?.status==="operational"?"RAG \u5C31\u7DD2":o?.status==="not_configured"?"\u672A\u8A2D\u5B9A":o?.status==="degraded"?"\u964D\u7D1A":"\u672A\u77E5",m=[["cube","Qdrant \u5411\u91CF\u7D22\u5F15",n],["layers",`Embedding\uFF08${t.judgment_vector_model||"\u2014"}\uFF09`,i],["brain","RAG \u56DE\u7B54\u7BA1\u7DDA",o],["sparkles","LLM \u6A21\u578B",c]];return`<section class="card data-section rag-index-card">
    <div class="side-card-head">
      <span class="side-card-title">${g("database",14)}RAG \u8CC7\u6599\u73FE\u6CC1</span>
      ${De(o?.status,p)}
    </div>
    <div class="side-card-body">
      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-value">${d(u)}</div>
          <div class="mini-stat-label">\u5224\u6C7A</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${d(l)}</div>
          <div class="mini-stat-label">\u5DF2\u7D22\u5F15</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${v}%</div>
          <div class="mini-stat-label">\u7D22\u5F15\u8986\u84CB</div>
        </div>
      </div>
      <div class="side-status-list">
        ${m.map(([y,_,L])=>`<div class="side-status-row">
              <span>${g(y,13)}${r(_)}</span>
              ${De(L?.status,L?.status==="not_configured"?"\u672A\u8A2D\u5B9A":void 0)}
            </div>`).join("")}
      </div>
      <div class="side-card-foot" style="padding:0;border:0;margin-top:10px">
        Collection\uFF1A${r(t.judgment_vector_collection||"\u2014")} \xB7
        ${h} points \xB7 \u5269\u9918 ${d(b)} \u7B46\u5F85\u7D22\u5F15
      </div>
    </div>
    <div class="side-card-foot">
      PostgreSQL \u5224\u6C7A\u6587\u4EF6\u3001Qdrant \u5411\u91CF\u7D22\u5F15\u8207 llama-server \u6A21\u578B\u72C0\u614B\u7686\u70BA\u5373\u6642\u6AA2\u67E5\uFF1B\u672A\u5C31\u7DD2\u6642\u6703\u660E\u78BA\u964D\u7D1A\u3002
    </div>
  </section>`}function Fr(e){let t=Number(e);if(!Number.isFinite(t))return"\u2014";let s=Math.max(0,Math.min(100,t));return`${Number.isInteger(s)?s:s.toFixed(1)}%`}function zs(e){return Math.max(0,Number(e?.duration_ms)||0)}function fv(e,t){let s=e?.pipeline&&typeof e.pipeline=="object"?e.pipeline:null,a=Array.isArray(s?.stages)?s.stages:[],n=Number(s?.total_ms)||a.reduce((b,p)=>b+zs(p),0),i=Math.max(0,Number(t?.initMs)||0),o=Math.max(0,Number(t?.requestMs)||0),c=Math.max(o,n),l=Math.max(0,c-n),u=[],v=t?.requestStartedAt||e?.checked_at||null,h=t?.requestFinishedAt||e?.checked_at||null;if(i>.5&&u.push({key:"page-init",label:"\u9801\u9762\u521D\u59CB\u5316",caption:"\u5EFA\u7ACB\u670D\u52D9\u7E3D\u89BD\u9AA8\u67B6\u8207\u5C0E\u89BD",color:"#64748b",status:"success",duration_ms:i,started_at:t?.initStartedAt||v,finished_at:v,message:"\u700F\u89BD\u5668\u5EFA\u7ACB\u9801\u9762\u3001\u8F09\u5165\u6A21\u7D44\u4E26\u6E96\u5099\u8ACB\u6C42\u3002"}),a.length){l>.5&&u.push({key:"http",label:"HTTP \u50B3\u8F38\uFF0F\u6392\u968A",caption:"\u700F\u89BD\u5668 \u2192 FastAPI",color:"#94a3b8",status:"success",duration_ms:l,started_at:v,finished_at:h,message:"\u5305\u542B\u9023\u7DDA\u3001\u8ACB\u6C42\u6392\u968A\u8207\u56DE\u61C9\u50B3\u8F38\u3002"}),u.push(...a);let b=a.reduce((m,y)=>m+zs(y),0),p=Math.max(0,n-b);p>.5&&u.push({key:"server-assemble",label:"\u4F3A\u670D\u5668\u5F59\u6574",caption:"\u72C0\u614B\u56DE\u61C9\u7D44\u88DD",color:"#cbd5e1",status:"success",duration_ms:p,started_at:a[a.length-1]?.finished_at||v,finished_at:h,message:"\u7D44\u88DD\u670D\u52D9\u3001\u8CC7\u6599\u91CF\u8207\u67B6\u69CB payload\u3002"})}else u.push({key:"status-request",label:"GET /api/status",caption:"\u670D\u52D9\u72C0\u614B\u8207\u8CC7\u6599\u91CF",color:"#64748b",status:"success",duration_ms:c,started_at:v,finished_at:h,message:"\u5F8C\u7AEF\u672A\u63D0\u4F9B\u968E\u6BB5\u660E\u7D30\uFF1B\u986F\u793A\u6574\u9AD4\u8ACB\u6C42\u6642\u9593\u3002"});return{total_ms:i+c,started_at:t?.initStartedAt||v,finished_at:h,stages:u,server_ms:n,request_ms:c,transport_ms:l,init_ms:i,detailed:!!s}}function bv(e){let t=e?.page_pipeline,s=Array.isArray(t?.stages)?t.stages:[];if(!t||!s.length)return"";let a=Math.max(0,Number(t.total_ms)||s.reduce((w,D)=>w+zs(D),0)),n=Math.max(a,s.reduce((w,D)=>w+zs(D),0),1),i=1.25,o=s.filter(w=>String(w.status||"success")!=="skipped"),c=s.filter(w=>["success","no_change"].includes(String(w.status||"success"))).length,l=s.filter(w=>w.status==="failed").length,u=s.reduce((w,D)=>zs(D)>zs(w)?D:w,s[0]),v=Math.max(0,Number(t.server_ms)||Number(e?.pipeline?.total_ms)||0),h=Math.max(0,Number(t.transport_ms)||0),b=Math.max(0,Number(t.init_ms)||0),p=s.map(w=>String(w.status||"success")==="skipped"?0:Math.max(zs(w)/n*100,i)),m=p.reduce((w,D)=>w+D,0),y=m>100?100/m:1,_=0,L=s.map((w,D)=>{let Q=String(w.status||"success"),N=Q==="skipped",ne=w.label||w.key||`\u968E\u6BB5 ${D+1}`,ce=w.caption||"",ee=zs(w),P=N?"\u2014":Me(ee),S=n>0?ee/n*100:0,C=N?0:p[D]*y,J=_;N||(_+=C);let O=w.color||"#64748b",z=Q==="failed"?"var(--danger)":O,oe=[`is-${Q}`,Q==="failed"?"is-error":"",N?"is-missing":""].filter(Boolean).join(" "),le=C>0?`<span class="rag-wf-bar status-wf-bar is-sequential" style="left:${J.toFixed(3)}%;width:${C.toFixed(4)}%;top:0;height:12px;--bar-color:${r(z)}" aria-hidden="true"></span>`:"",B=N?"\u7565\u904E":Q==="failed"?"\u5931\u6557":"\u5B8C\u6210",be=`${t.label||"status"}:${w.key||D}`,ue=[["\u72C0\u614B",B,!0],["\u958B\u59CB",w.started_at?_e(w.started_at):"\u2014",!0],["\u7D50\u675F",w.finished_at?_e(w.finished_at):"\u2014",!0],["\u8017\u6642",P,!0],["\u5360\u6574\u9AD4",Fr(S),!0],["\u8AAA\u660E",w.message||"",!1]].map(([Ee,Ie,Ne])=>Ne||Ie?`<span class="rag-wf-detail"><span>${r(Ee)}</span><strong>${r(String(Ie||"\u2014"))}</strong></span>`:"").join("");return`<details class="rag-wf-stage status-wf-stage ${oe}" data-status-wf-stage="${r(be)}"${Ho.has(be)?" open":""} style="--stage-color:${r(O)}">
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="status-wf-step">${String(D+1).padStart(2,"0")}</span> ${r(ne)}</strong>${ce?`<small>${r(ce)}</small>`:""}</span>
            </span>
            <span class="rag-wf-stage-meta">${r(P)} \xB7 ${r(B)} <span class="rag-wf-chevron">${g("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(`${ne}\uFF1A${B}\uFF0C\u8017\u6642 ${P}\uFF0C\u5360\u6574\u9AD4 ${Fr(S)}`)}">${le}</span>
        </summary>
        <div class="rag-wf-details">${ue}</div>
      </details>`}).join(""),M=t.detailed?"\u5F8C\u7AEF /api/status \u968E\u6BB5\u660E\u7D30":"\u5F8C\u7AEF\u672A\u63D0\u4F9B\u968E\u6BB5\u660E\u7D30\uFF0C\u986F\u793A\u6574\u9AD4\u8ACB\u6C42\u6642\u9593";return`<section class="report-card status-wf-card" data-status-pipeline>
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${g("activity",14)}\u670D\u52D9\u7E3D\u89BD\u8F09\u5165 Pipeline</span>
      <div class="index-runtime-metrics">
        <span class="index-runtime-metric" title="\u672C\u6B21\u9801\u9762\u521D\u59CB\u5316\u5230\u72C0\u614B\u56DE\u61C9\u5B8C\u6210\u7684\u7E3D\u6642\u9593\u3002"><span>\u7E3D\u8017\u6642</span><strong>${r(Me(a))}</strong></span>
        <span class="index-runtime-metric" title="\u5F8C\u7AEF /api/status \u6AA2\u67E5\u968E\u6BB5\u7684\u5408\u8A08\u6642\u9593\u3002"><span>Server</span><strong>${r(Me(v))}</strong></span>
        <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u8ACB\u6C42\u6642\u9593\u6263\u6389\u5F8C\u7AEF\u6AA2\u67E5\u5F8C\u7684\u50B3\u8F38\u8207\u6392\u968A\u6642\u9593\u3002"><span>HTTP \u50B3\u8F38</span><strong>${r(Me(h))}</strong></span>
        <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u5EFA\u7ACB\u9801\u9762\u9AA8\u67B6\u8207\u8F09\u5165\u6A21\u7D44\u7684\u6642\u9593\u3002"><span>\u9801\u9762\u521D\u59CB\u5316</span><strong>${r(Me(b))}</strong></span>
        <span class="index-runtime-metric" title="\u8017\u6642\u6700\u9577\u7684\u6AA2\u67E5\u968E\u6BB5\u3002"><span>\u6700\u6162\u968E\u6BB5</span><strong>${r(`${u?.label||"\u2014"} \xB7 ${Me(zs(u))}`)}</strong></span>
        <span class="index-runtime-metric" title="\u5B8C\u6210\u7684\u6AA2\u67E5\u968E\u6BB5\u6578 / \u7E3D\u968E\u6BB5\u6578\uFF1B\u5931\u6557\u968E\u6BB5\u6703\u4EE5\u7D05\u8272\u6A19\u793A\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${d(c)} / ${d(s.length)}${l?` \xB7 \u5931\u6557 ${d(l)}`:""}</strong></span>
      </div>
    </div>
    <div class="status-wf-summary">
      <span>\u6AA2\u67E5 <strong>${r(_e(e.checked_at))}</strong></span>
      <span>API <strong class="mono">${r(Vs())}</strong></span>
      <span>\u7248\u672C <strong class="mono">v${r(e.version||"\u2014")}</strong></span>
      <span>\u74B0\u5883 <strong>${r(e.environment||"\u2014")}</strong></span>
      <span>${r(M)}</span>
    </div>
    <div class="status-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${r(Me(a))}</span>
      </div>
      <div class="rag-wf-legend workflow-wf-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span><i class="is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="is-failed-state"></i>\u5931\u6557</span>
        <span><i class="is-empty-state"></i>\u7565\u904E</span>
      </div>
      <div class="rag-wf-stages">${L}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u986F\u793A\u672C\u6B21\u958B\u555F\u670D\u52D9\u7E3D\u89BD\u7684\u9801\u9762\u521D\u59CB\u5316\u3001HTTP \u5F80\u8FD4\u3001\u5F8C\u7AEF\u6AA2\u67E5\u8207\u56DE\u61C9\u5F59\u6574\u3002\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u5931\u6557\u968E\u6BB5\u4EE5\u7D05\u8272\u6A19\u793A\uFF0C\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\uFF1B\u6975\u77ED\u968E\u6BB5\u4FDD\u7559\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u8017\u6642\u8207\u8AAA\u660E\u3002</p>
    </div>
  </section>`}function vv(e){let t=e.data||{},s=Array.isArray(e.services)?e.services:[],a=rv(e.status),n=s.find(u=>u.id==="qdrant"),i=s.find(u=>u.id==="rag"),o=s.find(u=>u.id==="llm"),c=us(),l=ou[c]||c;return`<section class="status-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge ${a.tone==="warn"?"is-warn":a.tone==="danger"?"is-danger":""}">
            <span class="status-dot ${a.tone==="ok"?"is-ok":a.tone==="warn"?"is-warn":"is-danger"}" aria-hidden="true"></span>
            ${r(a.label)}
          </span>
          <span class="badge badge-neutral badge-mono">v${r(e.version||"\u2014")}</span>
          <span class="badge badge-neutral badge-mono">${r(e.environment||"\u2014")}</span>
        </div>
        <h2 class="status-headline">${r(a.headline)}</h2>
        <p class="status-copy">${r(a.copy)}</p>
        <div class="status-meta">
          <span>${g("clock",11)} \u6AA2\u67E5\u6642\u9593 ${_e(e.checked_at)} \xB7 ${r(sn(e.checked_at))}</span>
          <span>${g("server",11)} ${s.length} \u500B\u670D\u52D9\u5143\u4EF6</span>
          <span>${g("database",11)} ${d(t.total_current)} \u7B46\u73FE\u884C\u8CC7\u6599</span>
          <span>${g("layers",11)} ${d(t.parquet_files)} \u500B\u539F\u59CB Parquet</span>
          <span title="API \u4F4D\u5740\u4F86\u6E90\uFF1A${r(l)}">${g("link",11)} ${r(Vs())}</span>
        </div>
      </div>
    </section>

    ${bv(e)}

    <div class="service-grid">${s.map(iv).join("")}</div>

    ${gv(e)}

    <div class="status-summary">
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u6CD5\u898F</div>
        <div class="metric-value">${d(t.law_count)}</div>
        <div class="metric-foot">source_type = law</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u547D\u4EE4</div>
        <div class="metric-value">${d(t.order_count)}</div>
        <div class="metric-foot">source_type = order</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u689D\u6587\u7E3D\u6578</div>
        <div class="metric-value">${d(t.article_count)}</div>
        <div class="metric-foot">\u73FE\u884C\u7248\u672C\u5408\u8A08</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u8CC7\u6599\u7248\u672C</div>
        <div class="metric-value">${d(t.version_count)}</div>
        <div class="metric-foot">\u539F\u59CB Parquet \u7248\u672C</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u4E0B\u8F09\u57F7\u884C</div>
        <div class="metric-value">${d(t.run_count)}</div>
        <div class="metric-foot">\u542B\u6210\u529F\u3001\u7121\u8B8A\u66F4\u8207\u5931\u6557</div>
      </div>
    </div>

    ${n?.status==="not_configured"||i?.status==="not_configured"||o?.status==="not_configured"?`<div class="data-section">${Fe({tone:"info",title:"\u90E8\u5206 AI \u5143\u4EF6\u5C1A\u672A\u8A2D\u5B9A",text:`Qdrant\uFF1A${r(n?.detail||"\u672A\u8A2D\u5B9A")}\uFF1BRAG\uFF1A${r(i?.detail||"\u672A\u8A2D\u5B9A")}\uFF1BLLM\uFF1A${r(o?.detail||"\u672A\u8A2D\u5B9A")}\u3002\u9019\u4E9B\u72C0\u614B\u4E0D\u6703\u88AB\u507D\u88DD\u6210\u53EF\u7528\u3002`})}</div>`:""}`}function hv(e,t=!1){let s=Array.isArray(e.services)?e.services:[],a=e.architecture||{};return`<div class="data-section card architecture-card">
    <div class="section-head">
      <div>
        <div class="section-title">\u524D\u5F8C\u7AEF\u67B6\u69CB</div>
        <div class="section-sub">Client \u2192 Application \u2192 Pipelines \u2192 Data \xB7 \u6700\u65B0\u5C08\u6848\u5143\u4EF6\u8207\u5373\u6642\u5065\u5EB7\u72C0\u614B</div>
      </div>
      <span class="badge badge-neutral badge-mono">${d((a.flow||[]).length)} layers</span>
    </div>
    ${cv(a,s,t)}
  </div>`}function $v(e){let t=Array.isArray(e.endpoints)?e.endpoints:[],s=us(),a=ou[s]||s,n=qt("/api/docs"),i=qt("/api/openapi.json"),o=new Set(t.map(u=>lu(u.path).id)),c=t.reduce((u,v)=>{let h=String(v.method||"GET").toUpperCase();return u[h]=(u[h]||0)+1,u},{}),l=["GET","POST","PATCH","PUT","DELETE"].filter(u=>c[u]).map(u=>`${u} ${d(c[u])}`).join(" \xB7 ");return`<section class="status-hero api-endpoint-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge">
            <span class="status-dot is-ok" aria-hidden="true"></span>
            OpenAPI \u6700\u65B0
          </span>
          <span class="badge badge-neutral badge-mono">${d(t.length)} \u500B\u7AEF\u9EDE</span>
          <span class="badge badge-neutral badge-mono">${d(o.size)} \u500B\u5206\u985E</span>
        </div>
        <h2 class="status-headline">API \u7AEF\u9EDE\u76EE\u9304</h2>
        <p class="status-copy">\u7531 FastAPI \u76EE\u524D\u8DEF\u7531\u8868\u81EA\u52D5\u6574\u7406\uFF0C\u6DB5\u84CB REST\u3001SSE\u3001\u8CC7\u6599\u8655\u7406\u3001\u7248\u672C\u7D22\u5F15\u3001\u984C\u5EAB\u3001Benchmark\u3001\u6E2C\u8A66 Flow \u8207\u6A21\u578B\u670D\u52D9\u3002</p>
        <div class="status-meta">
          <span>${g("server",11)} API Base <span class="mono">${r(Vs())}</span>\uFF08${r(a)}\uFF09</span>
          <span>${g("terminal",11)} ${r(l||"\u2014")}</span>
          <span>${g("clock",11)} \u66F4\u65B0\u6642\u9593 ${_e(e.checked_at)}</span>
        </div>
      </div>
      <div class="api-endpoint-actions">
        <a class="btn btn-secondary btn-sm" href="${r(n)}" target="_blank" rel="noopener noreferrer">${g("external",13)}<span>Swagger UI</span></a>
        <a class="btn btn-ghost btn-sm" href="${r(i)}" target="_blank" rel="noopener noreferrer">OpenAPI JSON ${g("external",11)}</a>
      </div>
    </section>
    ${pv(t)}
    <p class="status-footnote">\u7AEF\u9EDE\u7531 FastAPI route table \u52D5\u614B\u7522\u751F\uFF1B\u4E92\u52D5\u5F0F\u6587\u4EF6\u4F4D\u65BC <a href="${r(n)}" target="_blank" rel="noopener noreferrer"><code>${r(n)}</code></a>\uFF0COpenAPI schema \u4F4D\u65BC <a href="${r(i)}" target="_blank" rel="noopener noreferrer"><code>${r(i)}</code></a>\u3002\u7AEF\u9EDE\u8B8A\u66F4\u5F8C\u91CD\u65B0\u6574\u7406\u6B64\u9801\u5373\u53EF\u53D6\u5F97\u6700\u65B0\u6E05\u55AE\u3002</p>`}function yv(e,t={}){let s=e.data||{},a=t.info||null,n=a?.counts||{},i=Number(s.judgment_indexed_count||0),o=Number(s.judgment_count||0),c=Number(s.judgment_index_remaining??Math.max(0,o-i)),l=Number(s.judgment_index_pending??c)||0,u=Number(s.judgment_index_changed||0),v=Number(s.judgment_index_stale||0),h=o>0?Math.max(0,Math.min(100,i/o*100)):null,b=Fr(h),p=s.judgment_index_fresh===!1||l>0||String(s.judgment_index_staleness?.status||"")==="stale",m=p?"is-warn":"",y=s.last_version||{},_=s.last_run||{},L=y.source_type==="law"?"\u6CD5\u898F":y.source_type==="order"?"\u547D\u4EE4":"\u2014",M=y.version_code?String(y.version_code):y.id?`#${d(y.id)}`:"\u2014",w=Number(s.legal_article_indexed_count||s.legal_index?.points_count||0),D=Number(s.legal_article_count||s.legal_index?.article_count||0),Q=D>0?Math.max(0,Math.min(100,w/D*100)):null,N=s.legal_article_stale===!0||String(s.legal_index?.status||"")==="stale",ne=N?"is-warn":"",ce=s.judgment_vector_alias||"\u2014",ee=s.judgment_vector_collection||"\u2014",P=s.legal_article_vector_alias||s.legal_index?.alias||"\u2014",S=s.legal_article_vector_collection||s.legal_index?.collection||"\u2014",C=p?"\u5224\u6C7A\u7D22\u5F15\u5F85\u66F4\u65B0":"\u8CC7\u6599\u7248\u672C\u4E00\u81F4",J=p?`\u5224\u6C7A\u7D22\u5F15\u5C1A\u7F3A ${d(l)} \u7B46`:"\u5224\u6C7A\u8CC7\u6599\u8207\u5411\u91CF\u7D22\u5F15\u4E00\u81F4",O=p?`PostgreSQL \u76EE\u524D\u6709 ${d(o)} \u7B46\u5224\u6C7A\uFF0CQdrant ${ee} \u5DF2\u7D22\u5F15 ${d(i)} \u7B46\uFF1B\u5C1A\u6709 ${d(l)} \u7B46\u5F85\u7D22\u5F15\u3002`:"PostgreSQL \u8207 Qdrant \u5224\u6C7A\u7B46\u6578\u4E00\u81F4\uFF1B\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u8207\u7D22\u5F15\u72C0\u614B\u540C\u6B65\u3002",z=ps(_.status||"idle").label,oe=_.finished_at||_.started_at;return`<section class="status-hero data-version-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge ${m}">
            <span class="status-dot ${p?"is-warn":"is-ok"}" aria-hidden="true"></span>
            ${r(C)}
          </span>
          <span class="badge badge-neutral badge-mono">${d(s.version_count)} \u500B\u8CC7\u6599\u7248\u672C</span>
          <span class="badge badge-neutral">${r(L)} \u6700\u65B0\u7248\u672C ${r(M)}</span>
        </div>
        <h2 class="status-headline">${r(J)}</h2>
        <p class="status-copy">${r(O)}</p>
        <div class="status-meta">
          <span>${g("clock",11)} \u6AA2\u67E5\u6642\u9593 ${_e(e.checked_at)}</span>
          <span>${g("database",11)} \u73FE\u884C\u8CC7\u6599 ${d(s.total_current)} \u7B46</span>
          <span>${g("layers",11)} \u539F\u59CB Parquet ${d(s.parquet_files)} \u500B \xB7 ${Oe(s.parquet_bytes)}</span>
          <span title="Qdrant alias \u8207\u76EE\u524D\u7248\u672C collection">${g("link",11)} <span class="mono">${r(ce)} \u2192 ${r(ee)}</span></span>
        </div>
      </div>
      <div class="data-version-ring ${m}" style="--coverage:${h===null?0:h.toFixed(1)}%">
        <div class="data-version-ring-inner">
          <strong>${b}</strong>
          <span>\u5224\u6C7A\u7D22\u5F15\u8986\u84CB</span>
          <small>${d(i)} / ${d(o)}</small>
        </div>
      </div>
    </section>

    <div class="status-summary data-version-metrics">
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u6CD5\u898F</div>
        <div class="metric-value">${d(s.law_count)}</div>
        <div class="metric-foot">source_type = law</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u547D\u4EE4</div>
        <div class="metric-value">${d(s.order_count)}</div>
        <div class="metric-foot">source_type = order</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u689D\u6587\u7E3D\u6578</div>
        <div class="metric-value">${d(s.article_count)}</div>
        <div class="metric-foot">\u73FE\u884C\u7248\u672C\u5408\u8A08</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u8CC7\u6599\u7248\u672C</div>
        <div class="metric-value">${d(s.version_count)}</div>
        <div class="metric-foot">${d(s.parquet_files)} \u500B\u539F\u59CB Parquet \xB7 ${Oe(s.parquet_bytes)}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u5224\u6C7A\u6587\u4EF6</div>
        <div class="metric-value">${d(s.judgment_count)}</div>
        <div class="metric-foot">PostgreSQL current</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Qdrant \u5224\u6C7A\u5411\u91CF\u7D22\u5F15</div>
        <div class="metric-value">${d(s.judgment_indexed_count)}</div>
        <div class="metric-foot">${b} \xB7 \u5269\u9918 ${d(l)} \u7B46</div>
      </div>
    </div>

    <div class="status-columns data-version-grid">
      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${g("database",14)}PostgreSQL \u8CC7\u6599\u7248\u672C</span>
          ${De(y.is_current?"operational":"degraded",y.is_current?"CURRENT":"HISTORY")}
        </div>
        ${y.id?`<div class="index-current-row">
                <span class="badge badge-info">${g("activity",11)}${r(L)} ${r(M)}</span>
                <strong class="mono">${_e(y.downloaded_at)}</strong>
                <span class="index-current-copy" title="${r(y.parquet_path||"")}">${r(y.parquet_path||"\u2014")}</span>
              </div>
              <div class="data-version-facts">
                ${Ze("\u8CC7\u6599\u7248\u672C\u7E3D\u6578",d(s.version_count),{mono:!0})}
                ${Ze("\u4E0B\u8F09\u57F7\u884C\u7E3D\u6578",d(s.run_count),{mono:!0})}
                ${Ze("\u7248\u672C ID",`#${d(y.id)}`,{mono:!0})}
                ${Ze("\u8CC7\u6599\u985E\u578B",L)}
                ${Ze("\u4F86\u6E90\u66F4\u65B0\u65E5",y.update_date||"\u2014")}
                ${Ze(`${L}\uFF0F\u689D\u6587`,`${d(y.law_count)} / ${d(y.article_count)}`)}
                ${Ze("\u4E0B\u8F09\u6642\u9593",_e(y.downloaded_at),{mono:!0})}
                ${Ze("\u8CC7\u6599\u72C0\u614B",y.is_current?"current":"history",{mono:!0})}
                ${Ze("Parquet \u6A94\u6848",y.parquet_path||"\u2014",{mono:!0,wide:!0})}
              </div>`:'<div class="report-empty-inline">\u5C1A\u672A\u532F\u5165\u4EFB\u4F55\u8CC7\u6599\u7248\u672C\u3002</div>'}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${g("browser",14)}IndexedDB \u672C\u6A5F\u8CC7\u6599</span>
          <span class="badge ${a?.available?"badge-ok":"badge-neutral"} badge-mono">${r(a?.mode==="memory"?"MEMORY":a?"INDEXEDDB":"LOADING")}</span>
        </div>
        ${a?`<div class="index-current-row">
                <span class="badge badge-info">${g("database",11)}${r(a.name||"judgment-console")} v${d(a.version)}</span>
                <strong class="mono">${d(a.total)} \u7B46</strong>
                <span class="index-current-copy">${d(n.query_history)} \u5247\u63D0\u554F \xB7 ${d(n.audit_events)} \u7B46\u7A3D\u6838 \xB7 ${d(n.settings)} \u9805\u8A2D\u5B9A</span>
              </div>
              <div class="data-version-facts">
                ${Ze("Schema \u7248\u672C",`v${d(a.version)}`,{mono:!0})}
                ${Ze("\u5132\u5B58\u6A21\u5F0F",a.mode||"\u2014",{mono:!0})}
                ${Ze("query_history",`${d(n.query_history)} / ${d(a.caps?.history)}`,{mono:!0})}
                ${Ze("audit_events",`${d(n.audit_events)} / ${d(a.caps?.audit)}`,{mono:!0})}
                ${Ze("settings",d(n.settings),{mono:!0})}
                ${Ze("\u7E3D\u7D00\u9304\u6578",d(a.total),{mono:!0})}
                ${Ze("\u5DF2\u7528\u5BB9\u91CF",Oe(a.usage_bytes),{mono:!0})}
                ${Ze("\u53EF\u7528\u914D\u984D",Oe(a.quota_bytes),{mono:!0})}
              </div>
              <p class="data-version-note">${g("info",12)}
                IndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u7AEF\u63D0\u554F\u6B77\u53F2\u3001\u8A2D\u5B9A\u8207\u7248\u672C\u7A3D\u6838\u4E8B\u4EF6\uFF1B\u4F3A\u670D\u5668\u8CC7\u6599\u4EE5 PostgreSQL \u8207 Parquet \u70BA\u6E96\u3002
              </p>`:`<div class="report-empty-inline">${t.loading||!t.error?"\u6B63\u5728\u8B80\u53D6\u700F\u89BD\u5668 IndexedDB\u2026":r(t.error?.message||"IndexedDB \u5C1A\u7121\u8CC7\u6599\u6216\u7121\u6CD5\u8B80\u53D6\u3002")}</div>`}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${g("brain",14)}Qdrant \u5224\u6C7A\u5411\u91CF\u7D22\u5F15</span>
          ${De(p?"degraded":"operational",p?"\u5F85\u66F4\u65B0":"\u4E00\u81F4")}
        </div>
        <div class="index-current-row">
          <span class="badge badge-info">${g("link",11)}Alias</span>
          <strong class="mono">${r(ce)}</strong>
          <span class="mono">\u2192 ${r(ee)}</span>
          <span class="index-current-copy">v#${d(s.judgment_vector_version_id)} \xB7 ${r(s.judgment_vector_model||"\u2014")}</span>
        </div>
        ${nu("\u7D22\u5F15\u8986\u84CB",h,`\u5DF2\u7D22\u5F15 ${d(i)} / ${d(o)} \u7B46 \xB7 \u5269\u9918 ${d(l)} \u7B46`,m)}
        <div class="data-version-facts">
          ${Ze("Qdrant points",d(s.judgment_vector_points),{mono:!0})}
          ${Ze("\u7D22\u5F15\u7248\u672C",`#${d(s.judgment_vector_version_id)} \xB7 ${s.judgment_vector_version_status||"legacy"}`,{mono:!0})}
          ${Ze("\u524D\u4E00\u7248\u672C",s.judgment_vector_previous_version_id?`#${d(s.judgment_vector_previous_version_id)}`:"\u2014",{mono:!0})}
          ${Ze("\u5F85\u88DC\uFF0F\u8B8A\u66F4\uFF0F\u5931\u6548",`${d(l)} / ${d(u)} / ${d(v)}`)}
          ${Ze("\u6700\u8FD1\u7D22\u5F15",_e(s.judgment_indexed_at),{mono:!0})}
          ${Ze("\u6A21\u578B",s.judgment_vector_model||"\u2014",{mono:!0})}
        </div>
        ${l>0?`<p class="data-version-note is-warn">${g("info",12)}\u5C1A\u6709 ${d(l)} \u7B46\u5224\u6C7A\u5C1A\u672A\u7D22\u5F15\uFF1B\u8ACB\u81F3\u300C\u8CC7\u6599\u8655\u7406 \u2192 Qdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u300D\u63A5\u7E8C\u88DC\u9F4A\u3002</p>`:""}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${g("shield",14)}Qdrant \u6CD5\u898F\uFF0F\u547D\u4EE4\u5411\u91CF\u7D22\u5F15</span>
          ${De(N?"degraded":"operational",N?"\u5F85\u66F4\u65B0":"\u4E00\u81F4")}
        </div>
        <div class="index-current-row">
          <span class="badge badge-info">${g("link",11)}Alias</span>
          <strong class="mono">${r(P)}</strong>
          <span class="mono">\u2192 ${r(S)}</span>
          <span class="index-current-copy">v#${d(s.legal_article_vector_version_id||s.legal_index?.version_id)}</span>
        </div>
        ${nu("\u689D\u6587\u7D22\u5F15\u8986\u84CB",Q,`\u5DF2\u7D22\u5F15 ${d(w)} / ${d(D)} \u689D`,ne)}
        <div class="data-version-facts">
          ${Ze("Qdrant points",d(w),{mono:!0})}
          ${Ze("\u73FE\u884C\u689D\u6587",d(D),{mono:!0})}
          ${Ze("\u5411\u91CF\u7DAD\u5EA6",d(s.legal_index?.dimension),{mono:!0})}
          ${Ze("\u6700\u8FD1\u7D22\u5F15",_e(s.legal_article_indexed_at||s.legal_index?.indexed_at),{mono:!0})}
          ${Ze("\u7D22\u5F15\u72C0\u614B",N?"stale":"fresh",{mono:!0})}
          ${Ze("Collection",S,{mono:!0})}
        </div>
      </section>

      <section class="card data-version-card is-wide-grid">
        <div class="side-card-head">
          <span class="side-card-title">${g("folder",14)}Parquet \u8207\u57F7\u884C\u72C0\u614B</span>
          <span class="badge badge-neutral badge-mono">${d(s.parquet_files)} FILES</span>
        </div>
        <div class="data-version-facts">
          ${Ze("\u539F\u59CB Parquet \u6A94\u6848",d(s.parquet_files),{mono:!0})}
          ${Ze("\u5408\u8A08\u5BB9\u91CF",Oe(s.parquet_bytes),{mono:!0})}
          ${Ze("PostgreSQL \u73FE\u884C\u8CC7\u6599",d(s.total_current),{mono:!0})}
          ${Ze("\u8CC7\u6599\u7248\u672C\u7E3D\u6578",d(s.version_count),{mono:!0})}
          ${Ze("\u6700\u8FD1\u4E0B\u8F09\u57F7\u884C",_.status?z:"\u2014")}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u6642\u9593",oe?_e(oe):"\u2014",{mono:!0})}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u8017\u6642",_.duration_ms?Me(_.duration_ms):"\u2014",{mono:!0})}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u7248\u672C",_.version_id?`#${d(_.version_id)}`:"\u2014",{mono:!0})}
        </div>
        <p class="data-version-note">${g("info",12)}
          \u539F\u59CB Parquet \u4FDD\u7559 raw\uFF0Fdelta \u8207 manifest\uFF1BPostgreSQL \u63D0\u4F9B current metadata \u8207\u7248\u672C\u72C0\u614B\uFF1BQdrant \u53EA\u4FDD\u5B58\u5411\u91CF\u8207 payload\u3002
        </p>
      </section>
    </div>`}function wv(e){let t=e.data||{};return`<section class="card data-section">
    <div class="side-card-head">
      <span class="side-card-title">${g("history",14)}\u6700\u8FD1\u4E0B\u8F09\u57F7\u884C</span>
      <span class="badge badge-neutral badge-mono">${d(t.run_count)} TOTAL</span>
    </div>
    ${mv(e.recent_runs)}
  </section>`}function _v(e){let t=Number(e);return Number.isFinite(t)?t>=90?"is-danger":t>=70?"is-warn":"":""}function du(e,t=""){let s=Math.max(0,Math.min(100,Number(e)||0));return`<div class="resource-bar ${t}"><span style="width:${s}%"></span></div>`}function ka(e,t,s,a,n){let i=_v(n);return`<article class="resource-card">
    <div class="resource-card-head">
      <span class="resource-card-label">${g(t,14)}${r(e)}</span>
      <strong>${r(s)}</strong>
    </div>
    ${du(n,i)}
    <div class="resource-card-detail">${a}</div>
  </article>`}function kv(e){let t=e.docker||{};if(!t.available)return`<section class="card data-section">
      <div class="side-card-head">
        <span class="side-card-title">${g("layers",14)}Docker</span>
        ${De("not_configured","\u672A\u9023\u7DDA")}
      </div>
      <div class="report-empty-inline">${r(t.detail||"Docker daemon \u672A\u9023\u7DDA\u3002")}</div>
    </section>`;let s=[...t.containers||[]].sort((i,o)=>{let c=i.service?0:1,l=o.service?0:1;return c-l||String(i.name).localeCompare(String(o.name))}),a=s.map(i=>`<tr>
        <td><strong>${r(i.name||"\u2014")}</strong>${i.service?`<span class="badge badge-neutral badge-mono">${r(i.service)}</span>`:""}</td>
        <td>${De(i.state==="running"?"operational":"degraded",i.state||"\u2014")}</td>
        <td class="cell-number">${i.cpu_percent===null||i.cpu_percent===void 0?"\u2014":`${d(i.cpu_percent)}%`}</td>
        <td class="cell-number">${Oe(i.memory_used)}${i.memory_limit?` / ${Oe(i.memory_limit)}`:""}</td>
        <td class="mono">${r(i.net_io||"\u2014")}</td>
        <td class="mono">${r(i.block_io||"\u2014")}</td>
        <td class="cell-number">${d(i.pids)}</td>
      </tr>`).join(""),n=(t.system||[]).map(i=>`<span class="resource-docker-pill">
        <strong>${r(i.type||"\u2014")}</strong>
        <span>${d(i.count)} \xB7 ${r(i.size||"\u2014")}</span>
      </span>`).join("");return`<section class="card data-section">
    <div class="side-card-head">
      <span class="side-card-title">${g("layers",14)}Docker \u5BB9\u5668\u4F7F\u7528\u8CC7\u6E90</span>
      <span class="badge badge-ok badge-mono">${d(s.length)} \u500B\u5BB9\u5668</span>
    </div>
    ${n?`<div class="resource-docker-system">${n}</div>`:""}
    ${a?`<div class="table-wrap resource-table-wrap">
            <table class="data-table is-compact">
              <thead><tr>
                <th scope="col">\u5BB9\u5668</th><th scope="col">\u72C0\u614B</th><th scope="col">CPU</th>
                <th scope="col">RAM</th><th scope="col">Net I/O</th><th scope="col">Block I/O</th>
                <th scope="col">PIDs</th>
              </tr></thead>
              <tbody>${a}</tbody>
            </table>
          </div>`:'<div class="report-empty-inline">\u76EE\u524D\u6C92\u6709\u57F7\u884C\u4E2D\u7684\u5BB9\u5668\u3002</div>'}
    <div class="side-card-foot">${r(t.detail||"Docker \u8CC7\u6E90\u7D71\u8A08")}</div>
  </section>`}function Sv(e){return`<div class="resource-section-head">
      <div>
        <div class="section-title">\u5404\u8CC7\u6599\u5EAB\u4F7F\u7528\u8CC7\u6E90</div>
        <div class="section-sub">\u5BB9\u5668 CPU\uFF0FRAM \u8207\u8CC7\u6599\u5EAB\u5167\u90E8\u5BB9\u91CF</div>
      </div>
    </div>
    <div class="resource-db-grid">${(Array.isArray(e.databases)?e.databases:[]).map(s=>{let a=s.id==="postgres",n=Array.isArray(s.tables)?s.tables:[],i=s.status==="operational"?"operational":s.status==="not_configured"?"not_configured":"degraded",o=a?`${Hs("\u8CC7\u6599\u5EAB",`<code>${r(s.database||"\u2014")}</code>`)}
           ${Hs("\u8CC7\u6599\u5EAB\u5927\u5C0F",`<strong>${Oe(s.storage_bytes)}</strong>`)}
           ${Hs("Docker volume",`<strong>${Oe(s.volume_bytes)}</strong>${s.volume_name?` <code>${r(s.volume_name)}</code>`:""}`)}
           ${Hs("\u9023\u7DDA\u6578",`<strong>${d(s.connections)}</strong>`)}`:`${Hs("Collection",`<code>${r(s.collection||"\u2014")}</code>`)}
           ${Hs("Docker volume",`<strong>${Oe(s.volume_bytes)}</strong>${s.volume_name?` <code>${r(s.volume_name)}</code>`:""}`)}
           ${Hs("\u5411\u91CF\u9EDE\u6578",`<strong>${d(s.points_count)}</strong>`)}
           ${Hs("Collections",`<strong>${d(s.collections)}</strong>`)}
           ${Hs("Segments",`<strong>${d(s.segments_count)}</strong>`)}`;return`<article class="resource-db-card">
        <div class="resource-db-head">
          <div>
            <div class="resource-db-title">${r(s.name||"\u2014")}</div>
            <div class="resource-db-kind">${r(s.kind||"")}</div>
          </div>
          ${De(i)}
        </div>
        <div class="resource-db-metrics">
          <div><span>CPU</span><strong>${s.cpu_percent===null||s.cpu_percent===void 0?"\u2014":`${d(s.cpu_percent)}%`}</strong></div>
          <div><span>RAM</span><strong>${Oe(s.memory_used)}</strong><small>${s.memory_limit?` / ${Oe(s.memory_limit)}`:""}</small></div>
          <div><span>\u5BB9\u5668</span><strong class="mono">${r(s.container||"\u2014")}</strong><small>${r(s.container_status||"\u2014")}</small></div>
        </div>
        <div class="detail-list">${o}</div>
        ${n.length?`<div class="resource-table-wrap">
                <table class="data-table is-compact">
                  <thead><tr><th scope="col">\u8CC7\u6599\u8868</th><th scope="col">\u5927\u5C0F</th></tr></thead>
                  <tbody>${n.map(c=>`<tr>
                        <td class="mono">${r(c.name||"\u2014")}</td>
                        <td class="cell-number">${Oe(c.bytes)}</td>
                      </tr>`).join("")}</tbody>
                </table>
              </div>`:""}
        <div class="side-card-foot">${r(s.detail||"")}</div>
      </article>`}).join("")}</div>`}function Ua(e,t,s,a){let n=Number(t)||0,i=a?n/a*100:0;return`<div class="storage-row">
    <div class="storage-row-head">
      <span>${r(e)}</span>
      <strong>${Oe(n)}</strong>
    </div>
    ${du(i)}
    <div class="storage-row-detail">${s}</div>
  </div>`}function xv(e){let t=e.storage||{},s=t.application||{},a=t.parquet||{},n=t.docker||{},i=t.volumes||{},o=i.postgres||{},c=i.qdrant||{},l=Number(t.judgment_total_bytes||0);return`<section class="card data-section storage-section">
    <div class="side-card-head">
      <span class="side-card-title">${g("database",14)}\u786C\u789F\u4F7F\u7528\u7D44\u6210</span>
      <span class="badge badge-neutral badge-mono">${Oe(l)}</span>
    </div>
    <div class="storage-list">
      ${Ua("\u524D\u7AEF",s.frontend_bytes,`<span class="mono">${r(s.frontend_path||"\u2014")}</span>`,l)}
      ${Ua("\u5F8C\u7AEF",s.backend_bytes,`<span class="mono">${r(s.backend_path||"\u2014")}</span>`,l)}
      ${Ua("Docker \u6620\u50CF\uFF0F\u5BB9\u5668\uFF0F\u5FEB\u53D6",n.layers_bytes,`Images ${Oe(n.images_bytes)} \xB7 Containers ${Oe(n.containers_bytes)} \xB7 Build cache ${Oe(n.build_cache_bytes)}`,l)}
      ${Ua("PostgreSQL volume",o.size_bytes,`<span class="mono">${r(o.name||"\u2014")}</span>`,l)}
      ${Ua("Qdrant volume",c.size_bytes,`<span class="mono">${r(c.name||"\u2014")}</span>`,l)}
      ${Ua("Parquet",a.total_bytes,`\u6CD5\u898F ${Oe(a.law_bytes)} \xB7 \u5224\u6C7A ${Oe(a.judgment_bytes)}`,l)}
    </div>
    <div class="storage-total">
      <span>Judgment \u5143\u4EF6\u5408\u8A08</span>
      <strong>${Oe(l)}</strong>
    </div>
    <div class="side-card-foot">
      \u524D\u7AEF\uFF0B\u5F8C\u7AEF\u7A0B\u5F0F\u3001Docker \u6620\u50CF\uFF0F\u5BB9\u5668\uFF0F\u5EFA\u7F6E\u5FEB\u53D6\u3001PostgreSQL\uFF0FQdrant volume \u8207\u539F\u59CB Parquet\uFF1B\u4E0D\u542B .venv \u8207\u5176\u4ED6\u975E Judgment Docker volume\u3002
    </div>
  </section>`}function Av(e){let t=e.host||{},s=t.cpu||{},a=t.memory||{},n=t.swap||{},i=e.storage||{},o=i.filesystem||{},c=Number(i.judgment_total_bytes||0),l=Array.isArray(e.disk)?e.disk:[],u=l[0]||{},v=Number(o.total_bytes||u.total||0),h=v?c/v*100:0,b=[s.load_1,s.load_5,s.load_15].map(y=>y??"\u2014").join(" / "),p=t.uptime_seconds===null||t.uptime_seconds===void 0?"\u2014":Me(Number(t.uptime_seconds)*1e3),m=[u.label?ka("HDD \u5DF2\u4F7F\u7528","database",`${d(u.percent)}%`,`${Oe(u.used)} / ${Oe(u.total)} \xB7 \u5269\u9918 ${Oe(u.free)}<br><span class="mono">${r(u.path||"")}</span>`,u.percent):"",c?ka("Judgment \u5143\u4EF6\u5408\u8A08","layers",Oe(c),`\u7D04\u5360 HDD ${d(h)}% \xB7 \u524D\u7AEF\uFF0F\u5F8C\u7AEF\uFF0FDocker\uFF0FDB volume\uFF0FParquet`,h):"",...l.slice(1).map(y=>ka(`\u786C\u789F \xB7 ${y.label}`,"layers",`${d(y.percent)}%`,`${Oe(y.used)} / ${Oe(y.total)} \xB7 \u5269\u9918 ${Oe(y.free)}<br><span class="mono">${r(y.path||"")}</span>`,y.percent))].filter(Boolean).join("");return`<div class="resource-section-head">
      <div>
        <div class="eyebrow">SYSTEM RESOURCE USAGE</div>
        <div class="section-sub">\u66F4\u65B0\u6642\u9593 ${_e(e.checked_at)} \xB7 ${e.status==="operational"?"\u8CC7\u6E90\u8B80\u53D6\u6B63\u5E38":"\u90E8\u5206\u8CC7\u6E90\u964D\u7D1A"}</div>
      </div>
    </div>
    <div class="resource-grid">
      ${ka("CPU \u4F7F\u7528\u7387","cpu",`${d(s.percent)}%`,`${d(s.logical_cores)} \u908F\u8F2F\u6838\u5FC3 \xB7 ${d(s.physical_cores)} \u5BE6\u9AD4\u6838\u5FC3<br>Load ${r(b)}`,s.percent)}
      ${ka("\u8A18\u61B6\u9AD4","server",`${d(a.percent)}%`,`${Oe(a.used)} / ${Oe(a.total)} \xB7 \u53EF\u7528 ${Oe(a.available)}`,a.percent)}
      ${ka("Swap","layers",`${d(n.percent)}%`,`${Oe(n.used)} / ${Oe(n.total)}`,n.percent)}
      ${ka("\u7A0B\u5E8F\u8207\u958B\u6A5F","activity",`${d(t.processes)} \u500B\u7A0B\u5E8F`,`\u958B\u6A5F ${r(p)}<br>${r(t.platform||"")}`,null)}
    </div>
    <div class="resource-grid resource-disk-grid">${m||'<div class="report-empty-inline">\u627E\u4E0D\u5230\u53EF\u8B80\u53D6\u7684\u78C1\u789F\u3002</div>'}</div>
    ${xv(e)}
    ${kv(e)}
    ${Sv(e)}`}function ru(){return`<div class="resource-section-head">
      <div>
        <div class="skeleton skeleton-line" style="width:160px;height:18px"></div>
        <div class="skeleton skeleton-line" style="width:260px;margin-top:8px"></div>
      </div>
    </div>
    <div class="resource-grid">
      ${Array.from({length:4}).map(()=>'<div class="skeleton" style="height:120px;border-radius:var(--radius-md)"></div>').join("")}
    </div>
    <div class="skeleton" style="height:180px;margin-top:16px;border-radius:var(--radius-md)"></div>
    <div class="skeleton" style="height:220px;margin-top:16px;border-radius:var(--radius-md)"></div>`}function qv(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SYSTEM RESOURCE USAGE</div>
        <div class="report-title">\u7121\u6CD5\u53D6\u5F97\u7CFB\u7D71\u8CC7\u6E90</div>
        <div class="report-sub">\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u6578\u64DA\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Fe({tone:"danger",title:"\u8CC7\u6E90 API \u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u78BA\u8A8D judgment-web \u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" id="status-resources-retry">
          ${g("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}function Lv(e){return e.status==="operational"?{label:"\u5DF2\u9023\u7DDA",badge:"badge-ok"}:{label:"\u7121\u6CD5\u9023\u7DDA",badge:"badge-danger"}}function Mv(e,t){let s=Lv(e),a=Array.isArray(e.models)?e.models:[],n=a.length?a.map(i=>{let o=String(i.name||""),c=e.chat_model===o,l=e.embedding_model===o,u=i.size?Oe(i.size):"",v=i.modified_at?_e(i.modified_at):"",h=new Set((i.capabilities||[]).map(p=>String(p||"").toLowerCase())),b=[];return i.supports_chat===!0&&b.push(["Chat","badge-ok"]),h.has("embedding")&&b.push(["Embedding","badge-info"]),h.has("vision")&&b.push(["Vision","badge-neutral"]),h.has("tools")&&b.push(["Tools","badge-neutral"]),h.has("thinking")&&b.push(["Thinking","badge-neutral"]),h.has("speech")&&b.push(["Speech","badge-warn"]),i.is_reranker&&b.push(["Reranker","badge-neutral"]),b.length||b.push([i.capability_status==="untested"?"\u672A\u6E2C\u8A66":"\u7121 chat \u80FD\u529B","badge-neutral"]),`<div class="ollama-model-row">
            <div class="ollama-model-main">
              <strong>${r(o)}</strong>
              <span class="ollama-model-meta">${[u,v].filter(Boolean).map(p=>r(p)).join(" \xB7 ")||"\u2014"}</span>
              <div class="ollama-model-capabilities">${b.map(([p,m])=>`<span class="badge ${m}">${r(p)}</span>`).join("")}</div>
            </div>
            <div class="ollama-model-roles">
              ${c?'<span class="badge badge-ok">\u804A\u5929</span>':""}
              ${l?'<span class="badge badge-ok">\u5D4C\u5165</span>':""}
            </div>
            <div class="ollama-model-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="${c?"clear-model":"select-model"}" data-id="${e.id}" data-model="${r(o)}" data-role="chat">
                ${c?"\u65B7\u958B\u804A\u5929":"\u9023\u63A5\u804A\u5929"}
              </button>
              <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="${l?"clear-model":"select-model"}" data-id="${e.id}" data-model="${r(o)}" data-role="embedding">
                ${l?"\u65B7\u958B\u5D4C\u5165":"\u9023\u63A5\u5D4C\u5165"}
              </button>
            </div>
          </div>`}).join(""):`<div class="ollama-empty">${e.status==="operational"?"\u6B64\u4E3B\u6A5F\u6C92\u6709\u53EF\u7528\u6A21\u578B\u3002":"\u7121\u6CD5\u53D6\u5F97\u6A21\u578B\u5217\u8868\uFF0C\u8ACB\u78BA\u8A8D\u4E3B\u6A5F\u72C0\u614B\u3002"}</div>`;return`<article class="ollama-host-card${e.is_active?" is-active":""}">
    <div class="ollama-host-head">
      <div class="ollama-host-title">
        <div class="ollama-host-name">
          <strong>${r(e.name||e.base_url)}</strong>
          ${e.is_active?'<span class="badge badge-ok">\u76EE\u524D\u4F7F\u7528</span>':""}
          <span class="badge ${s.badge}">${s.label}</span>
        </div>
        <span class="mono ollama-host-url">${r(e.base_url)}</span>
        ${e.detail?`<span class="ollama-host-detail">${r(e.detail)}</span>`:""}
      </div>
      <div class="qb-actions">
        ${e.is_active?'<button class="btn btn-secondary btn-sm" type="button" data-ollama-action="deactivate-host">\u505C\u7528\u4E3B\u6A5F</button>':`<button class="btn btn-primary btn-sm" type="button" data-ollama-action="activate-host" data-id="${e.id}">\u4F7F\u7528\u6B64\u4E3B\u6A5F</button>`}
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="edit-host" data-id="${e.id}">${g("edit",13)}<span>\u7DE8\u8F2F</span></button>
        <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="delete-host" data-id="${e.id}">${g("trash",13)}<span>\u522A\u9664</span></button>
      </div>
    </div>
    <div class="ollama-model-list">${n}</div>
  </article>`}function Tv(e,t,s,a){if(s)return`<div class="report-card">
      ${Fe({tone:"danger",title:"Model Provider \u8B80\u53D6\u5931\u6557",text:r(s.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="refresh-hosts">${g("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;let n=e||{hosts:[],active_host_id:null},i=Array.isArray(n.hosts)?n.hosts:[],o=a?i.find(u=>Number(u.id)===Number(a)):null,c=o?o.base_url.replace(new RegExp(`:${o.port}$`),""):"http://127.0.0.1",l=o?"\u5132\u5B58\u8B8A\u66F4":"\u65B0\u589E\u4E3B\u6A5F";return`<div class="report-card ollama-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">MODEL PROVIDER</div>
        <div class="report-title">llama-server \u4E3B\u6A5F\u8207\u6A21\u578B</div>
        <div class="report-sub">\u7BA1\u7406\u53EF\u7528\u7684 llama-server \u9023\u7DDA\u3001\u76EE\u524D\u4F7F\u7528\u7684\u4E3B\u6A5F\uFF0C\u4EE5\u53CA\u4E3B\u6A5F\u4E0A\u7684\u804A\u5929\uFF0F\u5D4C\u5165\u6A21\u578B\u3002\u6BCF\u6B21\u958B\u555F\u6B64\u9801\u90FD\u6703\u91CD\u65B0\u53D6\u5F97\u4E3B\u6A5F\u8207\u6A21\u578B\u5217\u8868\uFF1Bembedding \u4E3B\u6A5F\u7684\u512A\u5148\u9806\u5E8F\u53EF\u5230\u300C\u8CC7\u6599\u8655\u7406\u300D\u7684\u57F7\u884C\u8CC7\u8A0A\u5361\u7247\u62D6\u79FB\u8ABF\u6574\u3002</div>
      </div>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="check-capabilities">${g("shield",14)}<span>\u6AA2\u67E5\u6A21\u578B\u80FD\u529B</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="refresh-hosts">${g("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    <div class="report-section">
      <form class="ollama-host-form" data-ollama-form="host">
        <input type="hidden" name="host_id" value="${o?o.id:""}" />
        <label class="field"><span class="field-label">\u540D\u7A31 <span class="field-tag">\u9078\u586B</span></span>
          <input class="input" name="name" value="${r(o?.name||"")}" placeholder="\u4F8B\u5982\uFF1Ax570 llama-server" />
        </label>
        <label class="field"><span class="field-label">\u4E3B\u6A5F\u7DB2\u5740</span>
          <input class="input" name="url" value="${r(c)}" placeholder="http://127.0.0.1" required />
        </label>
        <label class="field"><span class="field-label">Port</span>
          <input class="input" name="port" type="number" min="1" max="65535" value="${o?.port||11437}" required />
        </label>
        <div class="ollama-host-form-actions">
          <button class="btn btn-primary btn-sm" type="submit">${g("check",13)}<span>${l}</span></button>
          ${o?'<button class="btn btn-ghost btn-sm" type="button" data-ollama-action="cancel-host-edit">\u53D6\u6D88\u7DE8\u8F2F</button>':""}
        </div>
      </form>
      ${t?'<div class="ollama-loading"><span class="spinner"></span><span>\u8B80\u53D6 llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u2026</span></div>':i.length?`<div class="ollama-host-list">${i.map(u=>Mv(u,a)).join("")}</div>`:pt({iconName:"server",title:"\u5C1A\u672A\u8A2D\u5B9A llama-server \u4E3B\u6A5F",text:"\u8ACB\u5728\u4E0A\u65B9\u8F38\u5165\u7DB2\u5740\u8207 Port \u65B0\u589E\uFF0C\u6216\u4F7F\u7528 .env \u7684\u9810\u8A2D\u9023\u7DDA\u3002"})}
      <p class="report-sub" style="margin-top:12px">\u8A2D\u70BA\u804A\u5929\u6216\u5D4C\u5165\u6A21\u578B\u5F8C\uFF0C\u7CFB\u7D71\u6703\u4F7F\u7528\u76EE\u524D\u4E3B\u6A5F\u7684\u5C0D\u61C9\u6A21\u578B\u57F7\u884C AI \u51FA\u984C\u8207 RAG\uFF1B\u672A\u8A2D\u5B9A\u6642\u6CBF\u7528 .env \u7684 LLM_MODEL\uFF0FEMBEDDING_MODEL\u3002</p>
    </div>
  </div>`}function Ev(e,t,s=!1){let a=e?.data||{},n=e?ps(e.status):null,i=t?ps(t.status):null,o=(c,l="",u="neutral")=>{let v=document.querySelector(`[data-status-badge="${c}"]`);v&&(v.className=`badge badge-mono ${u==="ok"?"badge-ok":u==="warn"?"badge-warn":u==="danger"?"badge-danger":"badge-neutral"}`,v.textContent=l,v.hidden=!l)};for(let c of zo){let l=document.querySelector(`[data-nav-group="status"] [data-nav-tab="${c.id}"]`),u=s&&cu.has(c.id);if(l&&(l.classList.toggle("is-demo-locked",u),u?l.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u6B64\u7BA1\u7406\u529F\u80FD":delete l.dataset.demoLockTooltip),u){o(c.id,"LOCK");continue}c.id==="overview"?o(c.id,n?.label||"",n?.tone):c.id==="resources"?o(c.id,i?.label||"\u672A\u8B80\u53D6",i?.tone||"neutral"):c.id==="data"?o(c.id,d(a.version_count)):c.id==="tests"?o(c.id,"TEST"):c.id==="local-model"?o(c.id,"LLAMA-SERVER"):c.id==="runs"?o(c.id,d(a.run_count)):o(c.id,"")}}function jv(e,t,s,a,n,i,o,c=!1){if(e==="resources")return s?Av(s):a?ru():n?qv(n):ru();if(e==="local-model"){let l=i||{},u=!!l.loading||!l.hosts&&!l.error;return Tv(l.hosts||null,u,l.error||null,l.editingId||null)}return e==="architecture"?hv(t,c):e==="api"?$v(t):e==="data"?yv(t,o):e==="runs"?wv(t):vv(t)}function Nv(){return`<div class="status-hero">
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
    </div>`}function iu(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">STATUS CHECK</div>
        <div class="report-title">\u7121\u6CD5\u53D6\u5F97\u670D\u52D9\u72C0\u614B</div>
        <div class="report-sub">\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u5FEB\u53D6\u6216\u63A8\u6E2C\u7684\u670D\u52D9\u6578\u64DA\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Fe({tone:"danger",title:"\u72C0\u614B API \u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u78BA\u8A8D judgment-web \u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" id="status-retry">
          ${g("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}async function Cv(e,t){let s=ms(),a=!1,n=null,i=null,o=Zt("status",zo.map(ke=>ke.id),"overview"),c=null,l=!1,u=null,v=null,h=!1,b=null,p=null,m=null,y=!1,_=null,L=!1,M=!1,w=null,D=0,Q="",N=performance.now(),ne=new Date().toISOString(),ce=!1;e.innerHTML=`<section class="page status-page">
    <div class="page-header">
      <div>
        <div class="eyebrow">OBSERVABILITY</div>
        <h1 class="page-title">\u7CFB\u7D71\u67B6\u69CB\u8207\u670D\u52D9\u72C0\u614B</h1>
        <p class="page-subtitle">\u6AA2\u8996\u524D\u7AEF\u3001FastAPI\u3001PostgreSQL\u3001Parquet \u8207 AI \u5143\u4EF6\u7684\u5373\u6642\u5065\u5EB7\u72C0\u614B\uFF0C
          \u4E26\u5F9E\u4E3B\u9078\u55AE\u300C\u7CFB\u7D71\u72C0\u614B\u300D\u7684\u6B21\u9078\u55AE\u5207\u63DB\u670D\u52D9\u7E3D\u89BD\u3001\u7CFB\u7D71\u6E2C\u8A66\u3001Model Provider\u3001\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528\u3001\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u4E0B\u8F09\u7D00\u9304\u3002</p>
      </div>
      <div class="page-actions">
        ${s?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':`<label class="auto-refresh">
          <input type="checkbox" id="auto-refresh" />
          \u81EA\u52D5\u66F4\u65B0 30s\uFF08\u63A8\u9001\uFF09
        </label>`}
        <button class="btn btn-secondary" type="button" id="refresh-status">
          ${g("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <section class="status-panel" id="status-content">${Nv()}</section>
  </section>`;let ee=e.querySelector("#status-content"),P=e.querySelector("#refresh-status"),S=e.querySelector("#auto-refresh"),C=()=>{if(D+=1,typeof w=="function")try{w()}catch{}w=null,L=!1,M=!1},J=async()=>{let ke=++D;M=!0,Q="",ee.innerHTML="";try{let k=await Fo(ee,{setTitle:()=>{}},{embedded:!0});if(ke!==D||o!=="tests"){typeof k=="function"&&k();return}w=typeof k=="function"?k:null,L=!0}catch(k){ke===D&&o==="tests"&&(ee.innerHTML=iu(k))}finally{ke===D&&(M=!1)}},O=()=>{if(!i)return;if(Ev(i,c,s),s&&cu.has(o)){C();let k=fa("\u6B64\u5206\u985E\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u670D\u52D9\u7E3D\u89BD\u3001\u524D\u5F8C\u7AEF\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u4E0B\u8F09\uFF1B\u7CFB\u7D71\u6E2C\u8A66\u3001\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528\u3001Model Provider \u8207 OpenAPI \u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002");ee.innerHTML!==k&&(ee.innerHTML=k),Q=k;return}if(o==="tests"){!L&&!M&&J();return}C();let ke=jv(o,i,c,l,u,{hosts:v,loading:h,error:b,editingId:p},{info:m,loading:y,error:_},s);ke!==Q&&(ee.innerHTML=ke,Q=ke)},z=async({quiet:ke=!1}={})=>{if(!l){l=!0,u=null,o==="resources"&&!c&&O();try{let k=await H.systemUsage();if(a)return;c=k}catch(k){if(a)return;u=k,ke||q(k.message||"\u7121\u6CD5\u53D6\u5F97\u7CFB\u7D71\u8CC7\u6E90\u3002","danger")}finally{a||(l=!1,o==="resources"&&O())}}},oe=async({quiet:ke=!1}={})=>{if(!y){y=!0,_=null,o==="data"&&!m&&O();try{let k=await Wc();if(a)return;m=k}catch(k){if(a)return;_=k,ke||q(k.message||"\u7121\u6CD5\u8B80\u53D6 IndexedDB\u3002","danger")}finally{a||(y=!1,o==="data"&&O())}}},le=async({quiet:ke=!1}={})=>{if(!h){h=!0,b=null,o==="local-model"&&!v&&O();try{let k=await H.ollamaHosts();if(a)return;v=k}catch(k){if(a)return;b=k,ke||q(k.message||"\u7121\u6CD5\u53D6\u5F97 llama-server \u4E3B\u6A5F\u3002","danger")}finally{a||(h=!1,o==="local-model"&&O())}}},B=async()=>{await le({quiet:!0}),await be({quiet:!0})},be=async({quiet:ke=!1,status:k=null}={})=>{ke||(P.disabled=!0,qe(P,!0,"\u6AA2\u67E5\u4E2D\u2026"));let A=performance.now(),E=new Date().toISOString(),K=A,pe=E;try{let re=k||await H.status();if(K=performance.now(),pe=new Date().toISOString(),a)return;let R=!k&&!ce?Math.max(0,A-N):0;re.page_pipeline=re.pipeline||!i?.page_pipeline?fv(re,{initMs:R,initStartedAt:ne,requestStartedAt:E,requestFinishedAt:pe,requestMs:K-A}):i.page_pipeline,ce=!0,i=re,Ts(au,re),O(),ke||q("\u670D\u52D9\u72C0\u614B\u5DF2\u66F4\u65B0\u3002","ok",2200)}catch(re){if(a)return;o!=="tests"&&(Q="",ee.innerHTML=iu(re)),ke||q(re.message||"\u7121\u6CD5\u53D6\u5F97\u670D\u52D9\u72C0\u614B\u3002","danger")}finally{a||(P.disabled=!1,qe(P,!1))}},ue=async({quiet:ke=!1,status:k=null}={})=>{if(await be({quiet:ke,status:k}),!s&&(o==="resources"&&await z({quiet:ke}),o==="local-model"&&await le({quiet:ke}),!ke&&o==="tests")){let A=ee.querySelector("#tests-refresh");A&&A.click()}},Ee=ke=>{zo.some(k=>k.id===ke)&&(o=ke,Lt("status",o),O(),!s&&(o==="resources"&&!c&&!l&&z(),o==="data"&&!m&&!y&&oe(),o==="local-model"&&le()))},Ie=ke=>{ke.detail?.route==="status"&&Ee(ke.detail.tab||"overview")};window.addEventListener("judgment:subnav",Ie),ee.addEventListener("click",ke=>{ke.target.closest("#status-retry")&&be(),ke.target.closest("#status-resources-retry")&&z()}),ee.addEventListener("click",async ke=>{let k=ke.target.closest("[data-ollama-action]");if(!k)return;let A=k.dataset.ollamaAction,E=Number(k.dataset.id||0);if(A==="refresh-hosts"){await le();return}if(A==="edit-host"){p=E,O(),e.querySelector(".ollama-host-form")?.scrollIntoView({behavior:"smooth",block:"center"});return}if(A==="cancel-host-edit"){p=null,O();return}if(A==="delete-host"){if(!window.confirm(`\u78BA\u5B9A\u522A\u9664 llama-server \u4E3B\u6A5F #${E}\uFF1F`))return;try{await H.deleteOllamaHost(E),Number(p)===E&&(p=null),q("llama-server \u4E3B\u6A5F\u5DF2\u522A\u9664\u3002","info"),await B()}catch(K){q(K.message||"\u522A\u9664\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(A==="activate-host"){try{await H.activateOllamaHost(E),q("\u5DF2\u5207\u63DB\u4F7F\u7528\u7684 llama-server \u4E3B\u6A5F\u3002","ok"),await B()}catch(K){q(K.message||"\u5207\u63DB\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(A==="deactivate-host"){try{await H.deactivateOllamaHosts(),q("\u5DF2\u505C\u7528\u6307\u5B9A\u7684 llama-server \u4E3B\u6A5F\uFF0C\u5C07\u6CBF\u7528 .env \u8A2D\u5B9A\u3002","info"),await B()}catch(K){q(K.message||"\u505C\u7528\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(A==="check-capabilities"){qe(k,!0,"\u6AA2\u67E5\u4E2D\u2026");try{await H.checkOllamaCapabilities(),q("\u5DF2\u66F4\u65B0\u6240\u6709\u4E3B\u6A5F\u7684\u6A21\u578B\u80FD\u529B\u3002","ok",4e3),await B()}catch(K){q(K.message||"\u7121\u6CD5\u6AA2\u67E5\u6A21\u578B\u80FD\u529B\u3002","danger",7e3)}finally{qe(k,!1)}return}if(A==="select-model"||A==="clear-model"){let K=String(k.dataset.model||""),pe=String(k.dataset.role||"");try{A==="select-model"?(await H.selectOllamaModel(E,{model:K,role:pe}),q(`\u5DF2\u8A2D\u5B9A ${pe==="chat"?"\u804A\u5929":"\u5D4C\u5165"}\u6A21\u578B\uFF1A${K}`,"ok")):(await H.clearOllamaModel(E,{model:K,role:pe}),q(`\u5DF2\u53D6\u6D88 ${pe==="chat"?"\u804A\u5929":"\u5D4C\u5165"}\u6A21\u578B\u3002`,"info")),await B()}catch(re){q(re.message||"\u6A21\u578B\u8A2D\u5B9A\u5931\u6557\u3002","danger")}}}),ee.addEventListener("submit",async ke=>{let k=ke.target.closest("form[data-ollama-form='host']");if(!k)return;ke.preventDefault();let A=new FormData(k),E=Number(A.get("host_id")||0),K={name:String(A.get("name")||"").trim(),url:String(A.get("url")||"").trim(),port:Number(A.get("port")||11434)};try{E?(await H.updateOllamaHost(E,K),q("llama-server \u4E3B\u6A5F\u5DF2\u66F4\u65B0\u3002","ok")):(await H.addOllamaHost(K),q("llama-server \u4E3B\u6A5F\u5DF2\u65B0\u589E\u3002","ok")),p=null,await B()}catch(pe){let re=pe.detail||pe.payload?.detail,R=re?.errors?.join(" \xB7 ")||re?.message||pe.message||"\u5132\u5B58\u4E3B\u6A5F\u5931\u6557\u3002";q(R,"danger",8e3)}}),ee.addEventListener("toggle",ke=>{let k=ke.target.closest?.(".status-wf-stage[data-status-wf-stage]");if(!k||!ee.contains(k))return;let A=k.dataset.statusWfStage||"";A&&(k.open?Ho.add(A):Ho.delete(A))},!0),P.addEventListener("click",()=>ue());let Ne=()=>{n&&(n(),n=null)};S&&S.addEventListener("change",()=>{Ne(),S.checked&&(n=Bt("status",(ke,k)=>{a||ue({quiet:!0,status:k?.snapshot||null})}),ue({quiet:!0}),q("\u5DF2\u555F\u7528\u5F8C\u7AEF\u63A8\u9001\u81EA\u52D5\u66F4\u65B0\uFF08\u6BCF 30 \u79D2\uFF09\u3002","info",2200))});let Ue=Os(au,120*1e3);return Ue?(i=Ue,ce=!0,O(),be({quiet:!0})):await be({quiet:!0}),oe({quiet:!0}),o!=="overview"&&Ee(o),t&&typeof t.setTitle=="function"&&t.setTitle(Jt),()=>{a=!0,window.removeEventListener("judgment:subnav",Ie),C(),Ne()}}var Vo={};ys(Vo,{SPECKIT_TABS:()=>vs,acceptanceStatusLabel:()=>zr,filterDocuments:()=>gu,render:()=>Bv,renderMarkdown:()=>Hr});var vs=["spec","acceptance","records"],Rv="acceptance",uu={spec:"Spec",acceptance:"\u4EBA\u5DE5\u9A57\u6536",records:"\u9A57\u6536\u8A18\u9304"},mu={"acceptance-records":"records"},Iv={spec:"SPEC",plan:"PLAN",tasks:"TASKS",research:"RESEARCH","data-model":"DATA MODEL",quickstart:"QUICKSTART",checklist:"CHECKLIST",report:"REPORT",document:"DOC"},Qo={pending:"\u5F85\u9A57\u6536",pass:"\u5DF2\u901A\u904E",fail:"\u672A\u901A\u904E"},Pv={pending:"badge-neutral",pass:"badge-ok",fail:"badge-danger"};function Go(e){let t=String(e||"document").toLowerCase();return Iv[t]||t.toUpperCase()}function zr(e){return Qo[e]||Qo.pending}function pu(e,t=""){let s=Object.prototype.hasOwnProperty.call(Qo,e)?e:"pending";return`<span class="${["badge",Pv[s],"speckit-status-badge",t].filter(Boolean).join(" ")}">${zr(s)}</span>`}function Ov(e,t=120){let s=String(e||"").replace(/\s+/g," ").trim();return s.length<=t?s:`${s.slice(0,Math.max(1,t-1))}\u2026`}function Jo(e,t){let s=String(e||"").trim().toLowerCase();return s?t.some(a=>String(a||"").toLowerCase().includes(s)):!0}function gu(e,t=""){let s=Array.isArray(e)?e:[],a=String(t||"").trim().toLowerCase();return a?s.filter(n=>Jo(a,[n.title,n.name,n.path,n.group,n.kind])):s}function xn(e){let t=r(String(e||"")),s=[];return t=t.replace(/`([^`]+)`/g,(a,n)=>(s.push(n),`\0${s.length-1}\0`)),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/__([^_]+)__/g,"<strong>$1</strong>"),t=t.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),t=t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(a,n,i)=>{let o=i.replace(/&amp;/g,"&");return/^(https?:\/\/|#)/i.test(o)?`<a href="${i}" target="_blank" rel="noopener noreferrer">${n}</a>`:n}),t=t.replace(/\u0000(\d+)\u0000/g,(a,n)=>`<code>${s[Number(n)]||""}</code>`),t}function Hr(e){let t=String(e||"").replace(/\r\n?/g,`
`).split(`
`),s=[],a=0;for(;a<t.length;){let n=t[a],i=n.match(/^\s*(```+|~~~+)\s*(.*)$/);if(i){let l=i[1][0],u=String(i[2]||"").trim().split(/\s+/)[0]||"",v=[];a+=1;let h=new RegExp(`^\\s*${l}{3,}\\s*$`);for(;a<t.length&&!h.test(t[a]);)v.push(t[a]),a+=1;a<t.length&&(a+=1);let b=u?` data-lang="${r(u)}"`:"";s.push(`<pre class="speckit-code"><code${b}>${r(v.join(`
`))}</code></pre>`);continue}if(!n.trim()){a+=1;continue}let o=n.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);if(o){let l=o[1].length;s.push(`<h${l} class="speckit-md-heading speckit-md-h${l}">${xn(o[2])}</h${l}>`),a+=1;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(n)){s.push("<hr />"),a+=1;continue}if(/^\s*>\s?/.test(n)){let l=[];for(;a<t.length&&/^\s*>\s?/.test(t[a]);)l.push(t[a].replace(/^\s*>\s?/,"")),a+=1;s.push(`<blockquote>${l.map(xn).join("<br>")}</blockquote>`);continue}if(/^\s*[-*+]\s+/.test(n)){let l=[];for(;a<t.length&&/^\s*[-*+]\s+/.test(t[a]);){let u=t[a].replace(/^\s*[-*+]\s+/,""),v=null,h=u.match(/^\[([ xX])\]\s+(.*)$/);h&&(v=h[1].toLowerCase()==="x",u=h[2]),l.push({text:u,checked:v}),a+=1}s.push(`<ul>${l.map(u=>`<li>${u.checked===null?"":`<span class="speckit-task${u.checked?" is-checked":""}" aria-hidden="true">${u.checked?"\u2713":"\u25CB"}</span> `}${xn(u.text)}</li>`).join("")}</ul>`);continue}if(/^\s*\d+\.\s+/.test(n)){let l=[];for(;a<t.length&&/^\s*\d+\.\s+/.test(t[a]);)l.push({number:t[a].match(/^\s*(\d+)\./)[1],text:t[a].replace(/^\s*\d+\.\s+/,"")}),a+=1;s.push(`<ol>${l.map(u=>`<li value="${r(u.number)}">${xn(u.text)}</li>`).join("")}</ol>`);continue}let c=[];for(;a<t.length&&t[a].trim()&&!/^(#{1,6})\s+/.test(t[a])&&!/^\s*(```+|~~~+)/.test(t[a])&&!/^\s*[-*+]\s+/.test(t[a])&&!/^\s*\d+\.\s+/.test(t[a])&&!/^\s*>\s?/.test(t[a])&&!/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(t[a]);)c.push(t[a]),a+=1;c.length?s.push(`<p>${c.map(xn).join("<br>")}</p>`):a+=1}return s.join(`
`)}function Sa(e){return`<div class="speckit-loading" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <span>${r(e||"\u8F09\u5165\u4E2D\u2026")}</span>
  </div>`}function xa(e,t,s){return`<div class="speckit-error-card">
    <div class="notice notice-danger" role="alert">
      <span class="notice-icon" aria-hidden="true">${g("alert",12)}</span>
      <div class="notice-body">
        <strong>${r(e||"\u8F09\u5165\u5931\u6557")}</strong>
        <p>${r(t||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}</p>
      </div>
    </div>
    <div class="speckit-error-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-speckit-retry="${r(s||"")}">
        ${g("refresh",14)}<span>\u91CD\u8A66</span>
      </button>
    </div>
  </div>`}function Dv(){let e=window.location.hash.replace(/^#\/?/,"").trim().split("/")[1]||"",t=mu[e]||e;return vs.includes(t)?t:Rv}async function Bv(e){let t={disposed:!1,activeTab:Dv(),spec:{loading:!1,loaded:!1,error:"",payload:null,query:"",selectedPath:"",docCache:new Map,currentDoc:null,docLoading:!1,docError:"",docSeq:0},acceptance:{loading:!1,loaded:!1,error:"",payload:null,query:"",selectedDoc:"",selectedItemId:"",pendingTarget:null,savingId:"",bulkSaving:!1},records:{loading:!1,loaded:!1,stale:!0,error:"",payload:null,status:"",query:"",limit:100,selectedId:""}},s=k=>{let A=t.activeTab===k;return`<button
      class="speckit-tab${A?" is-active":""}"
      id="speckit-tab-${k}"
      type="button"
      role="tab"
      aria-selected="${A?"true":"false"}"
      aria-controls="speckit-tabpanel-${k}"
      tabindex="${A?"0":"-1"}"
      data-speckit-tab="${k}"
    >
      <span>${uu[k]}</span>
      <span class="speckit-tab-count" data-speckit-tab-count="${k}" aria-hidden="true" hidden></span>
    </button>`},a=k=>{let A=t.activeTab===k;return`<div
      class="speckit-workspace-panel"
      id="speckit-tabpanel-${k}"
      role="tabpanel"
      aria-labelledby="speckit-tab-${k}"
      data-speckit-panel="${k}"
      ${A?"":"hidden"}
    >
      <aside class="speckit-side-pane" data-speckit-side="${k}" aria-label="${r(uu[k])}\u5074\u908A\u6B04"></aside>
      <section class="speckit-main-pane" data-speckit-main="${k}"></section>
    </div>`};e.innerHTML=`<section class="page speckit-page">
    <div class="page-header speckit-page-header">
      <div>
        <div class="eyebrow">SPEC KIT WORKSPACE</div>
        <h1 class="page-title">\u4EBA\u5DE5\u9A57\u6536</h1>
        <p class="page-subtitle">\u700F\u89BD specs/ \u8207 .specify/ \u7684 speckit \u6587\u4EF6\uFF0C\u57F7\u884C\u4EBA\u5DE5\u9A57\u6536\uFF0C\u4E26\u67E5\u8A62\u9A57\u6536\u8A18\u9304\u3002</p>
      </div>
      <div class="speckit-header-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-speckit-refresh>
          ${g("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <div class="speckit-tabs" role="tablist" aria-label="Spec \u5DE5\u4F5C\u53F0\u5206\u9801">
      ${vs.map(s).join("")}
    </div>
    <div class="speckit-workspace">
      ${vs.map(a).join("")}
    </div>
  </section>`;let n=k=>e.querySelector(`[data-speckit-side="${k}"]`),i=k=>e.querySelector(`[data-speckit-main="${k}"]`),o=()=>{e.querySelectorAll("[data-speckit-tab]").forEach(k=>{let A=k.dataset.speckitTab===t.activeTab;k.classList.toggle("is-active",A),k.setAttribute("aria-selected",A?"true":"false"),k.tabIndex=A?0:-1}),e.querySelectorAll("[data-speckit-panel]").forEach(k=>{k.hidden=k.dataset.speckitPanel!==t.activeTab})},c=()=>{let k=Number(t.acceptance.payload?.summary?.pending||0),A=e.querySelector('[data-speckit-tab-count="acceptance"]');A&&(A.hidden=k<=0,A.textContent=k>99?"99+":String(k))},l=()=>{let k=t.spec,A=k.payload;if(!A)return"";let E=gu(A.documents||[],k.query),K=[],pe=new Map;for(let re of E){let R=pe.get(re.group);R||(R={name:re.group,count:0,documents:[]},pe.set(re.group,R),K.push(R)),R.count+=1,R.documents.push(re)}return K.length?K.map(re=>`<section class="speckit-doc-group">
          <h3 class="speckit-doc-group-title">
            <span>${r(re.name)}</span>
            <span class="speckit-doc-group-count">${re.count}</span>
          </h3>
          <div class="speckit-doc-list">
            ${re.documents.map(R=>{let F=R.path===k.selectedPath;return`<button
                  class="speckit-doc-item${F?" is-selected":""}"
                  type="button"
                  data-speckit-doc="${r(R.path)}"
                  aria-current="${F?"true":"false"}"
                >
                  <span class="speckit-doc-kind">${r(Go(R.kind))}</span>
                  <span class="speckit-doc-title">${r(R.title||R.name)}</span>
                  <span class="speckit-doc-path">${r(R.path)}</span>
                </button>`}).join("")}
          </div>
        </section>`).join(""):'<p class="speckit-side-empty">\u627E\u4E0D\u5230\u7B26\u5408\u7684\u6587\u4EF6\u3002</p>'},u=()=>{let k=n("spec")?.querySelector("[data-speckit-spec-list]");k&&(k.innerHTML=l())},v=()=>{let k=n("spec");if(!k)return;let A=t.spec;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${Sa("\u8F09\u5165 Spec \u6587\u4EF6\u5217\u8868\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${xa("\u6587\u4EF6\u5217\u8868\u8F09\u5165\u5931\u6557",A.error,"spec")}</div>`;return}if(!A.payload){k.innerHTML="";return}k.innerHTML=`<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">Spec \u6587\u4EF6</h2>
          <p class="speckit-side-subtitle">specs/ \u8207 .specify/ \u7684 Markdown \u6587\u4EF6</p>
        </div>
        <span class="speckit-side-count">${A.payload.total||0} \u4EFD</span>
      </div>
      <input
        class="speckit-search"
        type="search"
        data-speckit-doc-query
        placeholder="\u641C\u5C0B\u6587\u4EF6\u6A19\u984C\u3001\u8DEF\u5F91\u6216\u7FA4\u7D44"
        aria-label="\u641C\u5C0B Spec \u6587\u4EF6"
        value="${r(A.query)}"
      />
      <div class="speckit-spec-groups" data-speckit-spec-list>
        ${l()}
      </div>
    </div>`},h=()=>{let k=i("spec");if(!k)return;let A=t.spec;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${Sa("\u8F09\u5165 Spec \u6587\u4EF6\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${xa("Spec \u6587\u4EF6\u8F09\u5165\u5931\u6557",A.error,"spec")}</div>`;return}if(!A.payload){k.innerHTML="";return}if(!A.selectedPath){k.innerHTML=`<div class="speckit-main-card">${pt({iconName:"file",title:"\u6C92\u6709\u53EF\u700F\u89BD\u7684 Spec \u6587\u4EF6",text:"\u627E\u4E0D\u5230 specs/ \u6216 .specify/ \u4E0B\u7684 Markdown \u6587\u4EF6\u3002"})}</div>`;return}if(A.docLoading){k.innerHTML=`<div class="speckit-main-card">${Sa("\u8B80\u53D6\u6587\u4EF6\u5167\u5BB9\u2026")}</div>`;return}if(A.docError){k.innerHTML=`<div class="speckit-main-card">${xa("\u6587\u4EF6\u5167\u5BB9\u8B80\u53D6\u5931\u6557",A.docError,"spec")}</div>`;return}let E=A.currentDoc;if(!E){k.innerHTML=`<div class="speckit-main-card">${pt({iconName:"file",title:"\u9078\u64C7\u4E00\u4EFD Spec \u6587\u4EF6",text:"\u5F9E\u5DE6\u5074\u5217\u8868\u9078\u64C7\u6587\u4EF6\u4EE5\u700F\u89BD\u5167\u5BB9\u3002"})}</div>`;return}k.innerHTML=`<article class="report-card speckit-doc-card">
      <div class="report-head speckit-doc-head">
        <div class="report-title-group">
          <div class="report-kicker">${r(Go(E.kind))} \xB7 SPEC KIT</div>
          <div class="report-title">${r(E.title||E.name)}</div>
          <div class="report-sub speckit-doc-path-line">${r(E.path)}</div>
        </div>
        <div class="speckit-doc-meta">
          <span class="badge badge-neutral badge-mono">${r(Go(E.kind))}</span>
          <span class="speckit-meta-text">${Number(E.line_count)||0} \u884C</span>
          <span class="speckit-meta-text">${r(Oe(E.size))}</span>
          <span class="speckit-meta-text">${_e(E.modified_at)}</span>
        </div>
      </div>
      <div class="speckit-markdown">
        ${Hr(E.content)}
      </div>
    </article>`},b=async(k,{force:A=!1}={})=>{let E=t.spec;if(E.selectedPath=k,E.docError="",!A&&E.docCache.has(k)){E.currentDoc=E.docCache.get(k),E.docLoading=!1,v(),h();return}let K=++E.docSeq;E.docLoading=!0,E.currentDoc=null,v(),h();try{let pe=await H.speckitDocument(k);if(t.disposed||K!==E.docSeq)return;E.docCache.set(k,pe),E.currentDoc=pe,E.docLoading=!1,v(),h()}catch(pe){if(t.disposed||K!==E.docSeq)return;E.docLoading=!1,E.docError=pe?.message||"\u8B80\u53D6\u6587\u4EF6\u5931\u6557\u3002",v(),h()}},p=async({force:k=!1}={})=>{let A=t.spec;if(!A.loading&&!(A.loaded&&!k)){k&&(A.docCache.clear(),A.docSeq+=1),A.loading=!0,A.error="",v(),h();try{let E=await H.speckitDocuments();if(t.disposed)return;A.payload=E,A.loaded=!0,A.loading=!1;let K=E.documents||[];if(!A.selectedPath||!K.some(pe=>pe.path===A.selectedPath)){let pe=K.find(re=>re.kind==="spec")||K[0];A.selectedPath=pe?.path||"",A.currentDoc=null}v(),h(),A.selectedPath&&await b(A.selectedPath,{force:k})}catch(E){if(t.disposed)return;A.loading=!1,A.error=E?.message||"\u8F09\u5165\u6587\u4EF6\u5217\u8868\u5931\u6557\u3002",v(),h()}}},m=k=>{let A=t.acceptance.payload;return A&&(A.documents||[]).find(E=>E.document===k)||null},y=k=>{let A=t.acceptance.payload;return A?(A.items||[]).filter(E=>E.document===k):[]},_=(k,A=null)=>Jo(t.acceptance.query,[k.label,k.code,k.text,k.section,k.note,k.document,k.document_title,A?.title,A?.status]),L=()=>{let k=t.acceptance,A=m(k.selectedDoc);return y(k.selectedDoc).filter(E=>_(E,A))},M=()=>(t.acceptance.payload?.documents||[]).filter(k=>Number(k.pending||0)>0),w=()=>{let k=t.acceptance;if(!k.payload)return;let A=M();if(A.some(E=>E.document===k.selectedDoc)||(k.selectedDoc=A[0]?.document||"",k.selectedItemId=""),k.selectedDoc){let E=y(k.selectedDoc);(!k.selectedItemId||!E.some(K=>K.id===k.selectedItemId))&&(k.selectedItemId=E[0]?.id||"")}else k.selectedItemId=""},D=()=>{let k=t.acceptance;if(!k.payload)return"";let E=M().filter(K=>Jo(k.query,[K.title,K.document,K.group])||y(K.document).some(pe=>_(pe,K)));return E.length?E.map(K=>{let pe=K.document===k.selectedDoc,re=Number(K.pass||0)+Number(K.fail||0);return`<button
          class="speckit-acceptance-doc${pe?" is-selected":""}"
          type="button"
          data-speckit-acceptance-doc="${r(K.document)}"
          aria-current="${pe?"true":"false"}"
        >
          <span class="speckit-doc-title speckit-acceptance-doc-name">${r(K.document)}</span>
          <span class="speckit-doc-path">${r(K.title||"")}</span>
          <span class="speckit-doc-progress">
            <span class="speckit-progress-count">${re}/${K.total}</span>
            <span class="speckit-progress-pending">${K.pending} \u5F85\u9A57\u6536</span>
          </span>
        </button>`}).join(""):`<p class="speckit-side-empty">${k.query?"\u627E\u4E0D\u5230\u7B26\u5408\u7684\u5F85\u9A57\u6536\u6587\u4EF6\u3002":"\u76EE\u524D\u6C92\u6709\u5F85\u9A57\u6536\u6587\u4EF6\uFF0C\u5DF2\u5B8C\u6210\u9805\u76EE\u8ACB\u81F3\u300C\u9A57\u6536\u8A18\u9304\u300D\u67E5\u770B\u3002"}</p>`},Q=()=>{let k=n("acceptance");if(!k)return;let A=k.querySelector("[data-speckit-acceptance-docs]");A&&(A.innerHTML=D()),t.acceptance.selectedDoc&&ce()},N=()=>{let k=n("acceptance");if(!k)return;let A=t.acceptance;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${Sa("\u8F09\u5165\u9A57\u6536\u9805\u76EE\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${xa("\u9A57\u6536\u9805\u76EE\u8F09\u5165\u5931\u6557",A.error,"acceptance")}</div>`;return}let E=A.payload;if(!E){k.innerHTML="";return}let K=E.summary||{};k.innerHTML=`<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">\u4EBA\u5DE5\u9A57\u6536</h2>
          <p class="speckit-side-subtitle">\u50C5\u5217\u51FA\u72C0\u614B\u975E Implemented \u7684 spec</p>
        </div>
        <span class="speckit-side-count">${K.total||0} \u9805</span>
      </div>
      <div class="speckit-summary-grid" aria-label="\u9A57\u6536\u9032\u5EA6\u7D71\u8A08">
        <div class="speckit-summary-cell is-pending"><strong>${K.pending||0}</strong><span>\u5F85\u9A57\u6536</span></div>
        <div class="speckit-summary-cell is-pass"><strong>${K.pass||0}</strong><span>\u5DF2\u901A\u904E</span></div>
        <div class="speckit-summary-cell is-fail"><strong>${K.fail||0}</strong><span>\u672A\u901A\u904E</span></div>
        <div class="speckit-summary-cell"><strong>${K.documents||0}</strong><span>\u6587\u4EF6</span></div>
      </div>
      <input
        class="speckit-search"
        type="search"
        data-speckit-acceptance-query
        placeholder="\u641C\u5C0B\u6587\u4EF6\u8DEF\u5F91\u6216\u9A57\u6536\u5167\u5BB9"
        aria-label="\u641C\u5C0B\u9A57\u6536\u6587\u4EF6\u8207\u5167\u5BB9"
        value="${r(A.query)}"
      />
      <section class="speckit-side-section" aria-label="\u5F85\u9A57\u6536\u6587\u4EF6">
        <h3 class="speckit-side-section-title">\u5F85\u9A57\u6536\u6587\u4EF6\u8DEF\u5F91\uFF08${M().length}\uFF09</h3>
        <div class="speckit-acceptance-docs" data-speckit-acceptance-docs>
          ${D()}
        </div>
      </section>
    </div>`},ne=(k,A=!1,E="")=>{let K=k.id===t.acceptance.selectedItemId,pe=A?` disabled title="${r(E||"\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E\uFF0C\u7121\u6CD5\u518D\u8B8A\u66F4")}"`:"";return`<article class="speckit-acceptance-entry${K?" is-selected":""}${A?" is-locked":""}" data-speckit-item="${r(k.id)}" aria-label="${r(k.code||k.label||"\u9A57\u6536\u9805\u76EE")}">
      <div class="speckit-acceptance-text">${Hr(k.text||"")}</div>
      <div class="speckit-acceptance-actions">
        <button
          class="btn btn-primary btn-sm speckit-status-action${k.status==="pass"?" is-current":""}"
          type="button"
          data-speckit-status="pass"
          data-speckit-item-id="${r(k.id)}"
          aria-pressed="${k.status==="pass"?"true":"false"}"
          ${pe}
        >
          ${g("check",14)}<span>\u901A\u904E</span>
        </button>
        <button
          class="btn btn-secondary btn-sm speckit-status-action${k.status==="fail"?" is-current":""}"
          type="button"
          data-speckit-status="fail"
          data-speckit-item-id="${r(k.id)}"
          aria-pressed="${k.status==="fail"?"true":"false"}"
          ${pe}
        >
          ${g("x",14)}<span>\u672A\u901A\u904E</span>
        </button>
        <button
          class="btn btn-secondary btn-sm speckit-status-action${k.status==="pending"?" is-current":""}"
          type="button"
          data-speckit-status="pending"
          data-speckit-item-id="${r(k.id)}"
          aria-pressed="${k.status==="pending"?"true":"false"}"
          ${pe}
        >
          ${g("history",14)}<span>\u91CD\u8A2D\u5F85\u9A57\u6536</span>
        </button>
      </div>
    </article>`},ce=()=>{let k=i("acceptance");if(!k)return;let A=t.acceptance;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${Sa("\u8F09\u5165\u9A57\u6536\u9805\u76EE\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${xa("\u9A57\u6536\u9805\u76EE\u8F09\u5165\u5931\u6557",A.error,"acceptance")}</div>`;return}let E=m(A.selectedDoc);if(!E){let nt=M().length>0;k.innerHTML=`<div class="speckit-main-card">${pt({iconName:"shield",title:nt?"\u9078\u64C7\u9A57\u6536\u6587\u4EF6":"\u76EE\u524D\u6C92\u6709\u5F85\u9A57\u6536\u6587\u4EF6",text:nt?"\u5F9E\u5DE6\u5074\u9078\u64C7\u6587\u4EF6\u8DEF\u5F91\u5F8C\uFF0C\u5373\u53EF\u5728\u6587\u7AE0\u4E2D\u6AA2\u8996\u4E26\u9A57\u6536\u8A72\u6587\u4EF6\u5305\u542B\u7684\u5167\u5BB9\u3002":"\u6240\u6709\u5F85\u9A57\u6536\u6587\u4EF6\u90FD\u5DF2\u5B8C\u6210\uFF0C\u6B77\u53F2\u9A57\u6536\u7D00\u9304\u8ACB\u81F3\u300C\u9A57\u6536\u8A18\u9304\u300D\u67E5\u770B\u3002"})}</div>`;return}let K=L(),pe=Number(E.pass||0)+Number(E.fail||0),re=Number(E.total||0)>0&&Number(E.pass||0)===Number(E.total||0),R=!!A.bulkSaving,F=E.implementation_ready!==!1,G=Number(E.tasks_total||0),se=Number(E.tasks_completed||0),Y=F?"":`\u6B64\u6587\u4EF6\u5C1A\u672A\u5B8C\u6210 tasks.md \u5BE6\u4F5C\u4EFB\u52D9\uFF08${se}/${G}\uFF09\uFF0C\u5B8C\u6210\u5F8C\u624D\u80FD\u9032\u884C\u4EBA\u5DE5\u9A57\u6536`,W=!F||re||R||!!A.savingId,ve=F?re?"\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E\uFF0C\u7121\u6CD5\u518D\u8B8A\u66F4":"":Y,ge=!F||re||R||!!A.savingId,Ve=F?re?"\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E":"\u5C07\u6B64\u6587\u4EF6\u6240\u6709\u9A57\u6536\u9805\u76EE\u6A19\u8A18\u70BA\u901A\u904E":Y;k.innerHTML=`<article class="report-card speckit-acceptance-card speckit-acceptance-article" data-speckit-document="${r(E.document)}">
      <div class="report-head speckit-acceptance-head">
        <div class="report-title-group">
          <div class="report-kicker">\u4EBA\u5DE5\u9A57\u6536 \xB7 SPEC \u6587\u4EF6${E.modified_at?` \xB7 \u6A94\u6848\u6642\u9593 ${r(_e(E.modified_at))}`:""}</div>
          <div class="report-title speckit-acceptance-doc-title">${r(E.document)}</div>
          <div class="report-sub speckit-doc-path-line">${r(E.title||"")}${E.status?` \xB7 ${r(E.status)}`:""}</div>
        </div>
        <div class="speckit-acceptance-head-actions">
          ${G>0?`<span class="badge ${F?"badge-ok":"badge-warn"} badge-mono speckit-agent-progress" title="${r(F?"Agent \u81EA\u6211\u9A57\u6536\u5B8C\u6210\uFF1Atasks.md \u5168\u90E8\u4EFB\u52D9\u5DF2\u52FE\u9078":Y)}">Agent \u81EA\u9A57\u6536 ${se}/${G}</span>`:""}
          <span class="badge badge-neutral badge-mono">${pe}/${E.total}</span>
          <button
            class="btn btn-primary btn-sm speckit-pass-all"
            type="button"
            data-speckit-acceptance-pass-all
            data-speckit-document="${r(E.document)}"
            aria-busy="${R?"true":"false"}"
            ${ge?"disabled":""}
            title="${r(Ve)}"
          >
            ${g("check",14)}<span>\u5168\u90E8\u9A57\u6536\u901A\u904E</span>
          </button>
        </div>
      </div>
      <div class="speckit-acceptance-article-body">
        ${K.length?K.map(nt=>ne(nt,W,ve)).join(""):'<p class="speckit-side-empty">\u627E\u4E0D\u5230\u7B26\u5408\u7684\u9A57\u6536\u5167\u5BB9\u3002</p>'}
      </div>
    </article>`},ee=k=>{let A=t.acceptance;if(!A.payload||!k?.itemId)return!1;let E=A.payload.items.find(K=>K.id===k.itemId);return E?(A.selectedDoc=E.document,A.selectedItemId=E.id,!0):!1},P=async({force:k=!1}={})=>{let A=t.acceptance;if(!A.loading&&!(A.loaded&&!k)){A.loading=!0,A.error="",N(),ce();try{let E=await H.speckitAcceptance();if(t.disposed)return;A.payload=E,A.loaded=!0,A.loading=!1;let K=E.items||[],pe=E.documents||[];A.pendingTarget&&(ee(A.pendingTarget),A.pendingTarget=null),A.selectedDoc&&!pe.some(re=>re.document===A.selectedDoc)&&(A.selectedDoc="",A.selectedItemId=""),w(),N(),ce(),c()}catch(E){if(t.disposed)return;A.loading=!1,A.error=E?.message||"\u8F09\u5165\u9A57\u6536\u9805\u76EE\u5931\u6557\u3002",N(),ce()}}},S=async(k,A)=>{let E=t.acceptance,K=m(k);if(!(!K||E.bulkSaving||E.savingId)){if(K.implementation_ready===!1){q(`\u6B64\u6587\u4EF6\u5C1A\u672A\u5B8C\u6210 tasks.md \u5BE6\u4F5C\u4EFB\u52D9\uFF08${Number(K.tasks_completed||0)}/${Number(K.tasks_total||0)}\uFF09\uFF0C\u5B8C\u6210\u5F8C\u624D\u80FD\u9032\u884C\u4EBA\u5DE5\u9A57\u6536\u3002`,"warn");return}if(Number(K.total||0)>0&&Number(K.pass||0)===Number(K.total||0)){q("\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E\u3002","info");return}E.bulkSaving=!0,qe(A,!0,"\u5132\u5B58\u4E2D\u2026");try{let pe=await H.speckitBulkAcceptance(k,"pass");if(t.disposed)return;let re=E.payload;if(re&&Array.isArray(pe?.items)){let F=new Map(pe.items.map(G=>[G.id,G]));re.items=(re.items||[]).map(G=>F.has(G.id)?{...G,...F.get(G.id)}:G),pe.summary&&(re.summary=pe.summary),pe.documents&&(re.documents=pe.documents)}t.records.stale=!0,E.bulkSaving=!1,E.savingId="",w(),N(),ce(),c();let R=Number(pe?.changed_count||0);R>0?q(`\u5DF2\u5C07 ${R} \u9805\u9A57\u6536\u6A19\u8A18\u70BA\u901A\u904E\u3002`,"ok"):q("\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E\u3002","info")}catch(pe){if(t.disposed)return;E.bulkSaving=!1,qe(A,!1),q(pe?.message||"\u6279\u6B21\u66F4\u65B0\u9A57\u6536\u9805\u76EE\u5931\u6557\u3002","danger")}}},C=async(k,A,E)=>{let K=t.acceptance,pe=K.payload?.items?.find(F=>F.id===k);if(!pe||K.savingId||K.bulkSaving)return;let re=m(pe.document);if(re&&re.implementation_ready===!1){q(`\u6B64\u6587\u4EF6\u5C1A\u672A\u5B8C\u6210 tasks.md \u5BE6\u4F5C\u4EFB\u52D9\uFF08${Number(re.tasks_completed||0)}/${Number(re.tasks_total||0)}\uFF09\uFF0C\u5B8C\u6210\u5F8C\u624D\u80FD\u9032\u884C\u4EBA\u5DE5\u9A57\u6536\u3002`,"warn");return}if(re&&Number(re.total||0)>0&&Number(re.pass||0)===Number(re.total||0)){q("\u6B64\u6587\u4EF6\u6240\u6709\u9805\u76EE\u5DF2\u901A\u904E\uFF0C\u7121\u6CD5\u518D\u8B8A\u66F4\u3002","info");return}let R=pe.note||"";K.savingId=pe.id,qe(E,!0,"\u5132\u5B58\u4E2D\u2026");try{let F=await H.speckitUpdateAcceptance(pe.id,{status:A,note:R});if(t.disposed)return;let G=K.payload;if(G&&F?.item){let se=G.items.findIndex(Y=>Y.id===pe.id);se>=0&&(G.items[se]={...G.items[se],...F.item}),F.summary&&(G.summary=F.summary),F.documents&&(G.documents=F.documents)}t.records.stale=!0,K.savingId="",w(),N(),ce(),c(),F?.changed?A==="pass"?q("\u5DF2\u6A19\u8A18\u70BA\u901A\u904E\u3002","ok"):A==="fail"?q("\u5DF2\u6A19\u8A18\u70BA\u672A\u901A\u904E\u3002","warn"):q("\u5DF2\u91CD\u8A2D\u70BA\u5F85\u9A57\u6536\u3002","info"):q("\u6C92\u6709\u9700\u8981\u5132\u5B58\u7684\u8B8A\u66F4\u3002","info")}catch(F){if(t.disposed)return;K.savingId="",qe(E,!1),q(F?.message||"\u66F4\u65B0\u9A57\u6536\u9805\u76EE\u5931\u6557\u3002","danger")}},J=()=>{let k=t.records,A=k.payload?.records||[];return A.length?`<ul class="speckit-records-list">
      ${A.map(E=>{let K=E.item||{},pe=E.id===k.selectedId,re=Ov(E.note,70);return`<li>
            <button
              class="speckit-record-item${pe?" is-selected":""}"
              type="button"
              data-speckit-record="${r(E.id)}"
              aria-current="${pe?"true":"false"}"
            >
              <span class="speckit-record-head">
                ${pu(E.status)}
                <span class="speckit-record-time">${_e(E.created_at)}</span>
              </span>
              <span class="speckit-record-target">${r(K.document||K.label||K.code||E.item_id)}</span>
              <span class="speckit-record-path">${r([K.code||K.label,K.section].filter(Boolean).join(" \xB7 "))}</span>
              ${re?`<span class="speckit-record-note">${r(re)}</span>`:""}
            </button>
          </li>`}).join("")}
    </ul>`:`<p class="speckit-side-empty">${k.status||k.query?"\u627E\u4E0D\u5230\u7B26\u5408\u7684\u9A57\u6536\u8A18\u9304\u3002":"\u5C1A\u7121\u9A57\u6536\u8A18\u9304\u3002"}</p>`},O=()=>{let k=n("records");if(!k)return;let A=t.records;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${Sa("\u8F09\u5165\u9A57\u6536\u8A18\u9304\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-side-inner">${xa("\u9A57\u6536\u8A18\u9304\u8F09\u5165\u5931\u6557",A.error,"records")}</div>`;return}let E=A.payload;if(!E){k.innerHTML="";return}let K=E.counts||{},pe=[["","\u5168\u90E8\u72C0\u614B"],["pass","\u5DF2\u901A\u904E"],["fail","\u672A\u901A\u904E"],["pending","\u5F85\u9A57\u6536"]],re=(E.records?.length||0)<Number(E.total||0);k.innerHTML=`<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">\u9A57\u6536\u8A18\u9304</h2>
          <p class="speckit-side-subtitle">\u67E5\u8A62\u5DF2\u5132\u5B58\u7684\u9A57\u6536\u8B8A\u66F4\u6B77\u53F2</p>
        </div>
        <span class="speckit-side-count">${E.total||0} \u7B46</span>
      </div>
      <form class="speckit-records-filter" data-speckit-records-filter>
        <label class="speckit-filter-field">
          <span>\u72C0\u614B</span>
          <select data-speckit-records-status>
            ${pe.map(([R,F])=>`<option value="${r(R)}"${A.status===R?" selected":""}>${r(F)}</option>`).join("")}
          </select>
        </label>
        <label class="speckit-filter-field">
          <span>\u95DC\u9375\u5B57</span>
          <input
            type="search"
            data-speckit-records-query
            placeholder="\u6587\u4EF6\u3001\u9805\u76EE\u3001\u5099\u8A3B\u6216\u64CD\u4F5C\u8005"
            aria-label="\u641C\u5C0B\u9A57\u6536\u8A18\u9304"
            value="${r(A.query)}"
          />
        </label>
        <div class="speckit-filter-actions">
          <button class="btn btn-secondary btn-sm" type="submit">${g("search",13)}<span>\u67E5\u8A62</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-speckit-records-reset>\u6E05\u9664\u7BE9\u9078</button>
        </div>
      </form>
      <div class="speckit-records-counts">
        <span>\u7E3D\u8A18\u9304 ${K.total||0}</span>
        <span>\u901A\u904E ${K.pass||0}</span>
        <span>\u672A\u901A\u904E ${K.fail||0}</span>
        <span>\u5F85\u9A57\u6536 ${K.pending||0}</span>
      </div>
      <div class="speckit-records-list-wrap">
        ${J()}
      </div>
      ${re?`<button class="btn btn-secondary btn-sm speckit-load-more" type="button" data-speckit-records-more ${A.loading?"disabled":""}>${A.loading?"\u8F09\u5165\u4E2D\u2026":"\u8F09\u5165\u66F4\u591A"}</button>`:""}
    </div>`},z=()=>{let k=t.records;return(k.payload?.records||[]).find(E=>E.id===k.selectedId)||null},oe=()=>{let k=i("records");if(!k)return;let A=t.records;if(A.loading&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${Sa("\u8F09\u5165\u9A57\u6536\u8A18\u9304\u2026")}</div>`;return}if(A.error&&!A.payload){k.innerHTML=`<div class="speckit-main-card">${xa("\u9A57\u6536\u8A18\u9304\u8F09\u5165\u5931\u6557",A.error,"records")}</div>`;return}let E=z();if(!E){k.innerHTML=`<div class="speckit-main-card">${pt({iconName:"history",title:A.status||A.query?"\u627E\u4E0D\u5230\u7B26\u5408\u7684\u9A57\u6536\u8A18\u9304":"\u5C1A\u7121\u9A57\u6536\u8A18\u9304",text:A.status||A.query?"\u8ACB\u8ABF\u6574\u72C0\u614B\u6216\u95DC\u9375\u5B57\u5F8C\u91CD\u65B0\u67E5\u8A62\u3002":"\u5B8C\u6210\u4EBA\u5DE5\u9A57\u6536\u5F8C\uFF0C\u901A\u904E\u3001\u672A\u901A\u904E\u8207\u5099\u8A3B\u8B8A\u66F4\u6703\u8A18\u9304\u5728\u6B64\u8655\u3002"})}</div>`;return}let K=E.item||{},pe=E.previous_status?zr(E.previous_status):"\u2014";k.innerHTML=`<article class="report-card speckit-record-card">
      <div class="report-head speckit-acceptance-head">
        <div class="report-title-group">
          <div class="report-kicker">\u9A57\u6536\u8A18\u9304 \xB7 RECORD</div>
          <div class="report-title speckit-acceptance-doc-title">${r(K.document||E.item_id||"\u9A57\u6536\u6587\u4EF6")}</div>
          <div class="report-sub speckit-doc-path-line">${r([K.code||K.label,K.section].filter(Boolean).join(" \xB7 "))}</div>
        </div>
        <div class="speckit-acceptance-head-status">
          ${pu(E.status,"speckit-status-large")}
        </div>
      </div>
      <div class="speckit-record-body">
        <dl class="speckit-meta-grid">
          <div><dt>\u72C0\u614B\u8B8A\u66F4</dt><dd>${r(pe)} \u2192 ${zr(E.status)}</dd></div>
          <div><dt>\u64CD\u4F5C\u8005</dt><dd>${r(E.actor||"\u2014")}</dd></div>
          <div><dt>\u6642\u9593</dt><dd>${_e(E.created_at)}</dd></div>
          <div><dt>\u9805\u76EE ID</dt><dd class="speckit-mono">${r(E.item_id||"\u2014")}</dd></div>
        </dl>
        <section class="speckit-record-target" aria-label="\u9A57\u6536\u9805\u76EE\u5FEB\u7167">
          <div class="speckit-section-label">\u9A57\u6536\u9805\u76EE\u5167\u5BB9</div>
          <div class="speckit-acceptance-text">${Hr(K.text||"\uFF08\u627E\u4E0D\u5230\u6B64\u9805\u76EE\u7684\u5FEB\u7167\u6587\u5B57\uFF09")}</div>
        </section>
        <section class="speckit-record-note-box" aria-label="\u9A57\u6536\u5099\u8A3B">
          <div class="speckit-section-label">\u5099\u8A3B</div>
          <p class="speckit-record-note-text">${E.note?r(E.note):"\uFF08\u672A\u586B\u5BEB\u5099\u8A3B\uFF09"}</p>
        </section>
        <div class="speckit-acceptance-actions">
          <button
            class="btn btn-secondary btn-sm"
            type="button"
            data-speckit-open-item
            data-item-id="${r(E.item_id||"")}"
            data-document="${r(K.document||"")}"
          >
            ${g("shield",14)}<span>\u958B\u555F\u4EBA\u5DE5\u9A57\u6536\u9805\u76EE</span>
          </button>
        </div>
      </div>
    </article>`},le=async({force:k=!1,append:A=!1}={})=>{let E=t.records;if(!E.loading&&!(!A&&E.loaded&&!k&&!E.stale)){E.loading=!0,E.error="",O(),oe();try{let K=A&&E.payload?.records?.length||0,pe=await H.speckitRecords({status:E.status,q:E.query,limit:E.limit,offset:K});if(t.disposed)return;if(A&&E.payload){let re=new Set(E.payload.records.map(R=>R.id));E.payload={...pe,records:[...E.payload.records,...(pe.records||[]).filter(R=>!re.has(R.id))],limit:E.limit,offset:0}}else E.payload=pe;E.loaded=!0,E.stale=!1,E.loading=!1,(!E.selectedId||!(E.payload.records||[]).some(re=>re.id===E.selectedId))&&(E.selectedId=E.payload.records?.[0]?.id||""),O(),oe()}catch(K){if(t.disposed)return;E.loading=!1,E.error=K?.message||"\u8F09\u5165\u9A57\u6536\u8A18\u9304\u5931\u6557\u3002",A||(E.payload=null),O(),oe()}}},B=(k,A={})=>{if(!vs.includes(k))return;let E=t.activeTab!==k;t.activeTab=k,(E||A.resetHash)&&Lt("speckit",k),o(),k==="spec"?p({force:!!A.force}):k==="acceptance"?(A.target&&(t.acceptance.pendingTarget=A.target,t.acceptance.payload&&(ee(A.target),t.acceptance.pendingTarget=null,N(),ce())),P({force:!!A.force})):le({force:!!A.force})},be=()=>{t.activeTab==="spec"?p({force:!0}):t.activeTab==="acceptance"?P({force:!0}):le({force:!0})},ue=k=>{let A=k.target;if(!(A instanceof Element))return;let E=A.closest("[data-speckit-tab]");if(E){k.preventDefault(),B(E.dataset.speckitTab);return}if(A.closest("[data-speckit-refresh]")){be();return}let K=A.closest("[data-speckit-retry]");if(K){let Y=K.dataset.speckitRetry;Y==="spec"?p({force:!0}):Y==="acceptance"?P({force:!0}):Y==="records"&&le({force:!0});return}let pe=A.closest("[data-speckit-doc]");if(pe){b(pe.dataset.speckitDoc||"");return}let re=A.closest("[data-speckit-acceptance-doc]");if(re){let Y=t.acceptance;Y.selectedDoc=re.dataset.speckitAcceptanceDoc||"";let W=y(Y.selectedDoc)[0];Y.selectedItemId=W?.id||"",N(),ce();return}let R=A.closest("[data-speckit-acceptance-pass-all]");if(R){S(R.dataset.speckitDocument||"",R);return}let F=A.closest("[data-speckit-status]");if(F){C(F.dataset.speckitItemId||"",F.dataset.speckitStatus||"pending",F);return}let G=A.closest("[data-speckit-record]");if(G){t.records.selectedId=G.dataset.speckitRecord||"",O(),oe();return}if(A.closest("[data-speckit-records-more]")){le({append:!0});return}if(A.closest("[data-speckit-records-reset]")){t.records.status="",t.records.query="",le({force:!0});return}let se=A.closest("[data-speckit-open-item]");se&&B("acceptance",{target:{itemId:se.dataset.itemId||"",document:se.dataset.document||""}})},Ee=k=>{let A=k.target;A instanceof Element&&(A.matches("[data-speckit-doc-query]")?(t.spec.query=A.value||"",u()):A.matches("[data-speckit-acceptance-query]")?(t.acceptance.query=A.value||"",Q()):A.matches("[data-speckit-records-query]")&&(t.records.query=A.value||""))},Ie=k=>{let A=k.target;A instanceof Element&&A.matches("[data-speckit-records-status]")&&(t.records.status=A.value||"",le({force:!0}))},Ne=k=>{let A=k.target;if(!(A instanceof Element)||!A.matches("[data-speckit-records-filter]"))return;k.preventDefault();let E=A.querySelector("[data-speckit-records-query]");E&&(t.records.query=E.value||""),le({force:!0})},Ue=k=>{let A=k.target;if(!(A instanceof Element)||!A.closest("[data-speckit-tab]")||!["ArrowLeft","ArrowRight","Home","End"].includes(k.key))return;k.preventDefault();let K=vs.indexOf(t.activeTab),pe=K;k.key==="ArrowRight"?pe=(K+1)%vs.length:k.key==="ArrowLeft"?pe=(K-1+vs.length)%vs.length:k.key==="Home"?pe=0:k.key==="End"&&(pe=vs.length-1);let re=vs[pe];B(re),e.querySelector(`[data-speckit-tab="${re}"]`)?.focus()},ke=k=>{if(k.detail?.route!=="speckit")return;let A=mu[k.detail?.tab]||k.detail?.tab;vs.includes(A)&&A!==t.activeTab&&B(A)};return e.addEventListener("click",ue),e.addEventListener("input",Ee),e.addEventListener("change",Ie),e.addEventListener("submit",Ne),e.addEventListener("keydown",Ue),window.addEventListener("judgment:subnav",ke),Lt("speckit",t.activeTab),o(),B(t.activeTab),()=>{t.disposed=!0,e.removeEventListener("click",ue),e.removeEventListener("input",Ee),e.removeEventListener("change",Ie),e.removeEventListener("submit",Ne),e.removeEventListener("keydown",Ue),window.removeEventListener("judgment:subnav",ke)}}var Xo={};ys(Xo,{REQUIREMENT_ROLES:()=>Ur,REQUIREMENT_TABS:()=>An,initialRequirementTab:()=>bu,normalizeRequirementTab:()=>Yo,render:()=>Hv,renderRequirementArticle:()=>Wo,requirementRoleByTab:()=>fu});var Ur=[{id:"knowledge-graph",index:"01",eyebrow:"DATA ARCHITECT \xB7 KNOWLEDGE GRAPH",navLabel:"\u77E5\u8B58\u5716\u8B5C\uFF0FBI\uFF0F\u8CC7\u6599\u5DE5\u7A0B",title:"Data Architect, Knowledge Graph Engineer",scope:"\u77E5\u8B58\u8A9E\u610F\u8CC7\u6599\u7D50\u69CB",roles:["\u77E5\u8B58\u5716\u8B5C\u8A2D\u8A08\u5DE5\u7A0B\u5E2B","BI Engineer","\u8CC7\u6599\u5DE5\u7A0B\u5E2B"],features:[{name:"Power BI",locations:[]},{name:"ETL",locations:[{label:"\u8CC7\u6599\u8655\u7406 \u203A \u8655\u7406\u7E3D\u89BD",href:"#/processing/overview"},{label:"\u8CC7\u6599\u54C1\u8CEA \u203A \u54C1\u8CEA\u7E3D\u89BD",href:"#/quality/overview"}]},{name:"Neo4j",locations:[]}]},{id:"ai-engineer",index:"02",eyebrow:"AI ENGINEER",navLabel:"AI Engineer",title:"AI Engineer",scope:"AI / GenAI / Agent / LLM / RAG",roles:[],features:[{name:"AI / GenAI / Agent / LLM / RAG",locations:[{label:"RAG \u63D0\u554F",href:"#/rag"},{label:"\u8CC7\u6599\u54C1\u8CEA \u203A \u984C\u5EAB\u65B0\u589E",href:"#/quality/create"},{label:"\u7CFB\u7D71\u72C0\u614B \u203A Model Provider",href:"#/status/local-model"}]},{name:"\u958B\u767C Agent \u6D41\u7A0B\u8207\u5E73\u53F0\u670D\u52D9",locations:[]},{name:"LLM \u8ABF\u6821",locations:[{label:"\u7CFB\u7D71\u72C0\u614B \u203A Model Provider",href:"#/status/local-model"},{label:"\u7CFB\u7D71\u72C0\u614B \u203A \u7CFB\u7D71\u6E2C\u8A66",href:"#/status/tests"},{label:"\u6548\u80FD\u5831\u8868 \u203A RAG Benchmark",href:"#/performance/benchmark"}]}]},{id:"full-stack",index:"03",eyebrow:"FULL STACK DEVELOPER",navLabel:"Full Stack Developer",title:"Full Stack Developer",scope:"\u8CC7\u6599 Pipeline / ETL \u8655\u7406 / \u7CFB\u7D71\u958B\u767C\u8A2D\u8A08\u5DE5\u7A0B\u5E2B",roles:[],features:[{name:"\u8CC7\u6599 Pipeline",locations:[{label:"\u8CC7\u6599\u8655\u7406 \u203A \u8655\u7406\u7E3D\u89BD",href:"#/processing/overview"},{label:"\u6548\u80FD\u5831\u8868 \u203A RAG Pipeline",href:"#/performance/pipeline"}]},{name:"ETL \u8655\u7406",locations:[{label:"\u8CC7\u6599\u8655\u7406 \u203A \u8655\u7406\u7E3D\u89BD",href:"#/processing/overview"},{label:"\u8CC7\u6599\u54C1\u8CEA \u203A \u54C1\u8CEA\u7E3D\u89BD",href:"#/quality/overview"}]},{name:"\u7CFB\u7D71\u958B\u767C\u8A2D\u8A08",locations:[{label:"\u7CFB\u7D71\u72C0\u614B \u203A \u524D\u5F8C\u7AEF\u67B6\u69CB",href:"#/status/architecture"},{label:"\u7CFB\u7D71\u72C0\u614B \u203A API \u7AEF\u9EDE",href:"#/status/api"}]},{name:"Ontology \u641C\u5C0B\u8CC7\u6599\u5EAB",locations:[]},{name:"\u7CFB\u7D71\u5E73\u53F0\u6846\u67B6\u958B\u767C",locations:[{label:"\u7CFB\u7D71\u72C0\u614B \u203A \u524D\u5F8C\u7AEF\u67B6\u69CB",href:"#/status/architecture"},{label:"\u7CFB\u7D71\u72C0\u614B \u203A API \u7AEF\u9EDE",href:"#/status/api"}]},{name:"\u8CC7\u6599\u4E32\u63A5\u6574\u5408\u8207\u6E05\u6D17",locations:[{label:"\u8CC7\u6599\u8655\u7406 \u203A \u8655\u7406\u7E3D\u89BD",href:"#/processing/overview"},{label:"\u8CC7\u6599\u54C1\u8CEA \u203A \u54C1\u8CEA\u7E3D\u89BD",href:"#/quality/overview"},{label:"\u8CC7\u6599\u8655\u7406 \u203A \u6CD5\u9662\u540D\u7A31\u6B63\u898F\u5316",href:"#/processing/normalize_courts"}]},{name:"\u8CC7\u6599\u8996\u89BA\u5316",locations:[{label:"\u9996\u9801",href:"#/home"},{label:"\u6548\u80FD\u5831\u8868 \u203A \u6548\u80FD\u7E3D\u89BD",href:"#/performance/overview"},{label:"\u8CC7\u6599\u54C1\u8CEA \u203A \u54C1\u8CEA\u7E3D\u89BD",href:"#/quality/overview"}]}]},{id:"frontend-ux",index:"04",eyebrow:"FRONTEND / UX",navLabel:"Frontend / UX",title:"Frontend / UX \u5E73\u53F0\u524D\u4ECB\u9762\u8207 UX \u8A2D\u8A08\u5DE5\u7A0B\u5E2B",scope:"\u5E73\u53F0\u524D\u4ECB\u9762\u8207 UX \u8A2D\u8A08",roles:[],features:[{name:"\u5E73\u53F0\u524D\u4ECB\u9762",locations:[{label:"\u9996\u9801",href:"#/home"},{label:"RAG \u63D0\u554F",href:"#/rag"}]},{name:"\u5E73\u53F0 UX/UI \u8A2D\u8A08\u8207\u958B\u767C",locations:[{label:"\u9996\u9801",href:"#/home"},{label:"\u5E33\u865F\u9078\u55AE \u203A UI",href:""}]}]}],An=Ur.map(e=>e.id),Ko=An[0];function Yo(e){return An.includes(e)?e:Ko}function fu(e){let t=Yo(e);return Ur.find(s=>s.id===t)||Ur[0]}function bu(){return Yo(Zt("requirements",An,Ko))}function Fv(e){return!Array.isArray(e)||!e.length?"":`<span class="requirements-feature-locations">
    ${e.map(t=>{let s=r(t.label);return t.href?`<a class="requirements-feature-link" href="${r(t.href)}" title="\u524D\u5F80 ${s}">${s}</a>`:`<span class="requirements-feature-location">${s}</span>`}).join("")}
  </span>`}function Wo(e=Ko){let t=fu(e),s=t.roles.length?`<div class="requirements-article-roles" aria-label="\u89D2\u8272\u8077\u7A31">
        ${t.roles.map(a=>`<span class="badge badge-neutral">${r(a)}</span>`).join("")}
      </div>`:"";return`<article class="report-card requirements-article" data-requirement-article="${r(t.id)}">
    <div class="report-head requirements-article-head">
      <div class="report-title-group">
        <div class="report-kicker">${r(t.eyebrow)}</div>
        <h2 class="report-title">${r(t.title)}</h2>
        <div class="report-sub">${r(t.scope)}</div>
      </div>
      <span class="badge badge-info">ROLE ${r(t.index)}</span>
    </div>
    ${s}
    <div class="requirements-article-body">
      <div class="requirements-article-label-row">
        <h3 class="requirements-article-label">\u7DB2\u7AD9\u529F\u80FD\u5217\u8868</h3>
        <span class="requirements-article-count">${t.features.length} \u9805</span>
      </div>
      <ol class="requirements-feature-list">
        ${t.features.map((a,n)=>`<li class="requirements-feature-item" data-requirement-feature>
              <span class="requirements-feature-index">${String(n+1).padStart(2,"0")}</span>
              <span class="requirements-feature-name">${r(a.name)}</span>
              ${Fv(a.locations)}
            </li>`).join("")}
      </ol>
    </div>
  </article>`}async function Hv(e){let t={activeTab:bu()};e.innerHTML=`<section class="page requirements-page">
    <div class="page-header requirements-page-header">
      <div>
        <div class="eyebrow">ROLE REQUIREMENTS</div>
        <h1 class="page-title">AI\u5DE5\u7A0B\u5E2B\u9700\u6C42</h1>
        <p class="page-subtitle">\u9078\u64C7\u5DE6\u5074\u5B50\u9805\u76EE\uFF0C\u67E5\u770B\u8A72\u89D2\u8272\u5C0D\u61C9\u7684\u7DB2\u7AD9\u529F\u80FD\u5217\u8868\u3002</p>
      </div>
    </div>
    <div data-requirement-article-slot>
      ${Wo(t.activeTab)}
    </div>
  </section>`;let s=e.querySelector("[data-requirement-article-slot]"),a=()=>{s&&(s.innerHTML=Wo(t.activeTab))},n=i=>{if(i.detail?.route!=="requirements")return;let o=i.detail?.tab;An.includes(o)&&(t.activeTab=o,a())};return window.addEventListener("judgment:subnav",n),Lt("requirements",t.activeTab),()=>{window.removeEventListener("judgment:subnav",n)}}var vu="home",hu=new Set(["home","requirements"]),tc={home:{page:Oi},rag:{page:po},data:{page:Ki},quality:{page:Bo},performance:{page:to},processing:{page:xo},status:{page:Uo},tests:{page:Br},speckit:{page:Vo},requirements:{page:Xo},admin:{page:Mi}},Aa=document.getElementById("app-main"),Gr=null,Qr=0;function La(){let t=window.location.hash.replace(/^#\/?/,"").trim().split("/")[0]||vu;return Object.prototype.hasOwnProperty.call(tc,t)?t:vu}function zv(e){let t=document.querySelector(`[data-nav-group="${e}"]`);return t?[...t.querySelectorAll(".nav-sublink[data-nav-tab]")].map(s=>String(s.dataset.navTab||"")).filter(Boolean):[]}function Uv(e){let t=zv(e);return Zt(e,t,t[0]||"")}function Gv(){try{let e=new URLSearchParams(window.location.search);if(!(!!e.get("q")?.trim()||!!e.get("share")?.trim())||La()==="rag")return;window.history.replaceState(null,"",`${window.location.pathname}${window.location.search}#/rag`)}catch{}}function Qv(e){document.querySelectorAll(".nav-link[data-route]").forEach(t=>{let s=t.dataset.route===e;t.classList.toggle("is-active",s),s?t.setAttribute("aria-current","page"):t.removeAttribute("aria-current")}),yu(e)}function yu(e){document.querySelectorAll("[data-nav-group]").forEach(t=>{let s=t.querySelector(".nav-link[data-route]");if(!s)return;let a=String(s.dataset.route||""),n=a===e;t.classList.toggle("is-open",n),s.setAttribute("aria-expanded",String(n));let i=t.querySelector(".nav-submenu");i&&(i.hidden=!n);let o=n?Uv(a):"";t.querySelectorAll(".nav-sublink[data-nav-tab]").forEach(c=>{let l=!!o&&c.dataset.navTab===o;c.classList.toggle("is-active",l),l?c.setAttribute("aria-current","page"):c.removeAttribute("aria-current")})})}function Jv(e){return`<section class="page">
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
          <span class="notice-icon" aria-hidden="true">${g("alert",12)}</span>
          <div class="notice-body">
            <strong>\u7121\u6CD5\u5EFA\u7ACB\u9801\u9762</strong>
            <p>${r(e.message||"\u672A\u77E5\u932F\u8AA4")}</p>
          </div>
        </div>
        <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
          <button class="btn btn-secondary btn-sm" type="button" id="route-retry">
            ${g("refresh",14)}<span>\u91CD\u65B0\u8F09\u5165</span>
          </button>
        </div>
      </div>
    </div>
  </section>`}async function qa(){let e=La(),t=++Qr;document.body.dataset.route=e,window.dispatchEvent(new Event("judgment:close-sidebar")),Qv(e);let s=`#/${e}`,a=window.location.hash;if(a!==s&&!a.startsWith(`${s}/`)&&window.history.replaceState(null,"",s),typeof Gr=="function"){try{Gr()}catch{}Gr=null}if(document.body.classList.remove("rag-sidebar-active"),document.getElementById("app-sidebar-library")?.replaceChildren(),ga(),!Ds()){if(e==="admin"||e==="speckit"){document.title=Jt,Aa.innerHTML=Wn();return}if(e==="tests"){document.title=Jt,ui(Aa,e);return}if(Ks()){if(!hu.has(e)&&!Ys(e)){document.title=Jt,ui(Aa,e);return}}else if(e!=="home"&&!hu.has(e)){document.title=Jt,fc(Aa);return}}document.title=Jt;let n={route:e,navigate(i){tc[i]&&(window.location.hash=`#/${i}`)},setTitle(){t===Qr&&(document.title=Jt)}};try{let i=tc[e].page.render(Aa,n);Nc(),window.scrollTo({top:0,behavior:"auto"}),Aa.focus({preventScroll:!0});let o=await i;if(t!==Qr){typeof o=="function"&&o();return}Gr=typeof o=="function"?o:null}catch(i){if(t!==Qr)return;console.error("Failed to render route",e,i),Aa.innerHTML=Jv(i);let o=document.getElementById("route-retry");o&&o.addEventListener("click",()=>qa()),q("\u9801\u9762\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger")}}function Vv(){document.addEventListener("keydown",e=>{if(e.key!=="/"||e.metaKey||e.ctrlKey||e.altKey)return;let t=document.activeElement;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;let a=La(),n=a==="home"?"home-question":a==="rag"?"rag-question":"";if(!n)return;let i=document.getElementById(n);i&&(e.preventDefault(),i.focus())})}function Wv(){let e=document.querySelector('.nav-link[data-route="processing"]');if(!e)return;let t=e.querySelector(".nav-update-badge");t||(t=document.createElement("span"),t.className="nav-update-badge",t.hidden=!0,e.appendChild(t));let s=0,a=0,n=0,i=0,o=()=>{let l=[];s>0&&l.push(`\u6CD5\u898F\uFF0F\u547D\u4EE4\uFF0F\u5224\u6C7A\u6709 ${s} \u9805\u4F86\u6E90\u66F4\u65B0`),a>0&&l.push(`\u5224\u6C7A\u532F\u5165\u5F85\u8655\u7406 ${a} \u500B\u6708`),n>0&&l.push(`Qdrant \u5411\u91CF\u7D22\u5F15\u5F85\u88DC ${n} \u500B\u6708`),i>0&&l.push(`\u6CD5\u898F\uFF0F\u547D\u4EE4\u7D22\u5F15\u5F85\u91CD\u5EFA ${i} \u9805`);let u=s+a+n+i;if(!l.length||u<=0){t.hidden=!0;return}t.textContent=String(u),t.title=l.join("\uFF1B"),t.hidden=!1},c=async(l=null)=>{try{let u=l||await H.updatesStatus();s=Number(u.update_count)||0,u&&Object.prototype.hasOwnProperty.call(u,"import_pending_count")&&(a=Number(u.import_pending_count)||0),u&&Object.prototype.hasOwnProperty.call(u,"index_pending_count")&&(n=Number(u.index_pending_count)||0),u&&Object.prototype.hasOwnProperty.call(u,"legal_index_pending_count")&&(i=Number(u.legal_index_pending_count)||0),o()}catch{t.hidden=!0}};c(),Bt("updates",(l,u)=>c(u?.snapshot||null)),window.addEventListener("judgment:processing-pending",l=>{a=Number(l.detail?.count)||0,l.detail&&Object.prototype.hasOwnProperty.call(l.detail,"index_pending")&&(n=Number(l.detail.index_pending)||0),l.detail&&Object.prototype.hasOwnProperty.call(l.detail,"legal_index_pending")&&(i=Number(l.detail.legal_index_pending)||0),o()}),window.addEventListener("judgment:updates-changed",()=>c())}function Kv(){let e=window.JUDGMENT_CONFIG||{};return{projectVersion:String(e.projectVersion||""),assetVersion:String(e.assetVersion||""),gitCommit:String(e.gitCommit||""),gitDirty:e.gitDirty===!0,builtAt:String(e.builtAt||"")}}function Zo(e){let t=String(e||"").match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);return t?`${t[1]}-${t[2]}-${t[3]} ${t[4]}:${t[5]}`:String(e||"")}var Rt=null,Ga=null,qn=!1,ia=0,ec=0;function Jr(){let e=document.getElementById("app-sidebar-version");if(!e)return;let t=Kv(),s=Ds(),a=Rt?.project||{},n=Rt?.local?.build||{},i=Rt?.remote||{},o=Rt?.deployment||{},c=String(a.version||t.projectVersion||"\u2014"),l=String(a.git_commit||t.gitCommit||"").slice(0,8),u=a.git_dirty===!0||a.git_dirty==null&&t.gitDirty===!0,v=i.asset_version||n.asset_version||t.assetVersion,h=!!i.checking||Rt?.status==="checking"||!!Ga,b=o.status==="running",p=!!Rt?.update_available,m=Rt?.status==="unreachable",y="",_="neutral";s?b?(y="\u6B63\u5728\u91CD\u5EFA\u4E26\u767C\u5E03\u7DB2\u7AD9\u2026",_="warn"):p?(y="\u6709\u65B0\u7248\u53EF\u767C\u5E03\u5230\u5C55\u793A\u7AD9",_="warn"):h?y="\u6AA2\u67E5\u7DB2\u7AD9\u7248\u672C\u2026":m?(y="\u7DB2\u7AD9\u7121\u6CD5\u9023\u7DDA",_="danger"):Rt?.status==="current"?(y=`\u7DB2\u7AD9 ${Zo(i.asset_version||v)}`,_="ok"):Rt?.status==="unconfigured"?y="\u672A\u8A2D\u5B9A\u5C55\u793A\u7AD9\u7DB2\u5740":y=v?`\u672C\u6A5F ${Zo(v)}`:"\u7248\u672C\u8CC7\u8A0A":y=v?`\u524D\u7AEF ${Zo(v)}`:"\u672C\u6A5F\u524D\u7AEF";let L=`v${c}${l?` \xB7 ${l}${u?"+":""}`:""}`,M=`<span class="site-version-dot" aria-hidden="true"></span>
    <span class="site-version-copy">
      <span class="site-version-label">${r(L)}</span>
      <span class="site-version-detail">${r(y)}</span>
    </span>
    ${s?`<span class="site-version-action" aria-hidden="true">${p?"\u767C\u5E03":"\u203A"}</span>`:""}`;e.hidden=!1,e.className=`app-sidebar-version is-${_}`,s?(e.innerHTML=`<button type="button" class="site-version-button" id="site-version-button" aria-label="${r(`\u5C08\u6848 ${L}\uFF1B${y}\uFF1B\u958B\u555F\u7BA1\u7406\u8A2D\u5B9A`)}">${M}</button>`,e.querySelector("#site-version-button")?.addEventListener("click",()=>{window.location.hash="#/admin"})):e.innerHTML=`<div class="site-version-button is-static">${M}</div>`}async function Vr({force:e=!1}={}){return Jr(),Ds()?Ga||(!e&&qn&&Rt?Rt:(ia&&(window.clearTimeout(ia),ia=0),Ga=(async()=>{try{let t=e?await H.checkSiteVersion():await H.adminSiteVersion();return Rt=t,qn=!0,t?.remote?.checking||t?.status==="checking"?ec<15&&(ec+=1,ia=window.setTimeout(()=>{ia=0,qn=!1,Vr()},2e3)):ec=0,t}catch(t){return Rt={status:"unreachable",remote:{error:t.message||"\u7121\u6CD5\u8B80\u53D6\u7DB2\u7AD9\u7248\u672C\u3002"}},Rt}finally{Ga=null,Jr()}})(),Jr(),Ga)):(Rt=null,qn=!1,ia&&(window.clearTimeout(ia),ia=0),null)}window.addEventListener("judgment:site-version",e=>{Rt=e.detail||null,qn=!!Rt,Jr()});function Yv(e,t){return!e||!t?!0:!!e.admin!=!!t.admin||!!e.enabled!=!!t.enabled||String(e.expiresAt||"")!==String(t.expiresAt||"")||JSON.stringify(e.features||{})!==JSON.stringify(t.features||{})}function Xv(){document.querySelectorAll("[data-nav-group]").forEach(e=>{let t=e.querySelector(".nav-link[data-route]"),s=e.querySelector(".nav-submenu");!t||!s||t.addEventListener("click",a=>{if(a.metaKey||a.ctrlKey||a.shiftKey||a.altKey||a.button!==0||La()!==(t.dataset.route||""))return;a.preventDefault();let n=!e.classList.contains("is-open");e.classList.toggle("is-open",n),s.hidden=!n,t.setAttribute("aria-expanded",String(n))})}),document.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;let t=e.target.closest?.(".nav-sublink[data-nav-tab]");if(!t)return;let s=t.closest("[data-nav-group]"),a=String(s?.querySelector(".nav-link[data-route]")?.dataset.route||"");if(!a||La()!==a)return;e.preventDefault();let n=String(t.dataset.navTab||"overview");Lt(a,n),window.dispatchEvent(new CustomEvent("judgment:subnav",{detail:{route:a,tab:n}}))}),window.addEventListener("judgment:subnav-sync",e=>{let t=String(e.detail?.route||"");t&&yu(t)})}function Zv(){let e=document.getElementById("app-sidebar"),t=document.getElementById("app-sidebar-scrim"),s=document.getElementById("app-topbar-menu"),a=document.getElementById("app-sidebar-close");if(!e||!t||!s)return;let n=window.matchMedia("(max-width: 900px)"),i=()=>n.matches,o=(l,{restoreFocus:u=!1}={})=>{let v=!!(l&&i());if(document.body.classList.toggle("sidebar-open",v),s.setAttribute("aria-expanded",String(v)),!i()){e.removeAttribute("inert"),e.removeAttribute("aria-hidden");return}v?(e.removeAttribute("inert"),e.setAttribute("aria-hidden","false"),a?.focus({preventScroll:!0})):(e.setAttribute("inert",""),e.setAttribute("aria-hidden","true"),u&&s.focus({preventScroll:!0}))},c=()=>{if(!i()){document.body.classList.remove("sidebar-open"),e.removeAttribute("inert"),e.removeAttribute("aria-hidden"),s.setAttribute("aria-expanded","false");return}let l=document.body.classList.contains("sidebar-open");s.setAttribute("aria-expanded",String(l)),l?(e.removeAttribute("inert"),e.setAttribute("aria-hidden","false")):(e.setAttribute("inert",""),e.setAttribute("aria-hidden","true"))};s.addEventListener("click",()=>{o(!document.body.classList.contains("sidebar-open"))}),a?.addEventListener("click",()=>o(!1,{restoreFocus:!0})),t.addEventListener("click",()=>o(!1,{restoreFocus:!0})),document.addEventListener("keydown",l=>{l.key==="Escape"&&document.body.classList.contains("sidebar-open")&&o(!1,{restoreFocus:!0})}),document.querySelectorAll(".nav-link[data-route], .nav-sublink[data-nav-tab], [data-sidebar-new-chat]").forEach(l=>{l.addEventListener("click",()=>{i()&&o(!1)})}),e.addEventListener("click",l=>{i()&&l.target.closest('a, #settings-trigger, [data-rag-action="new-chat"], [data-history-open]')&&o(!1)}),window.addEventListener("judgment:close-sidebar",()=>o(!1)),typeof n.addEventListener=="function"?n.addEventListener("change",c):typeof n.addListener=="function"&&n.addListener(c),c()}async function $u(){Gv();let e=La();e==="processing"?H.processing({cached:!0,slim:!0}).catch(()=>null):e==="quality"&&H.quality({cached:!0}).catch(()=>null);let t=mc();t&&gc(t);let s=Vn();Gn(),Fn(),Hn(),Xv(),Zv(),Pc(),Vv();let a=!1,n=()=>{Ds()&&!a&&(Wv(),a=!0),Ds()&&Vr()};window.addEventListener("hashchange",qa),window.addEventListener("judgment:auth-changed",async()=>{let o=await Vn();Yn(o.me),n(),ga(),Vr({force:!0}),qa()}),window.addEventListener("judgment:demo-denied",async()=>{let o=await Vn();Yn(o.me),n(),ga(),qa()}),t&&(vi({user:t.me}),n(),ga(),qa());let i=await s;t?(Yn(i.me),n(),ga(),Yv(t,i)&&qa()):(vi({user:i.me}),n(),ga(),qa()),await Vr(),Pn()&&window.setTimeout(()=>{let o=La();(o==="rag"||o==="admin")&&(window.location.hash=Ds()?"#/tests":"#/home")},700)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",$u):$u();})();
