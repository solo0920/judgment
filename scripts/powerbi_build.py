#!/usr/bin/env python3
"""Generate the Judgment monitoring Power BI PBIP (TMDL semantic model + PBIR report).

Reads the embedded monitoring snapshot (build/powerbi/snapshot.json) and writes a
13-page PBIR report plus a TMDL semantic model with standalone M-embedded tables.
No external data sources, no custom visuals, no secrets.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import uuid
from collections import Counter
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SNAPSHOT = REPO_ROOT / "build" / "powerbi" / "snapshot.json"
DEFAULT_SKELETON = REPO_ROOT / "powerbi" / "skeleton"
DEFAULT_OUT = REPO_ROOT / "build" / "powerbi" / "pbip"

# ---------------------------------------------------------------------------
# Chinese display names for every source column (483 columns across 71 tables)
# ---------------------------------------------------------------------------

COLUMN_LABELS = {
    "Action": "動作",
    "ActionLabel": "動作名稱",
    "Actionable": "可行動數",
    "ActivatedAt": "啟用時間",
    "Active": "是否啟用",
    "ActiveFlag": "啟用狀態",
    "ActiveModel": "使用模型",
    "ActiveRole": "使用角色",
    "ActiveUrl": "使用網址",
    "Actor": "操作者",
    "Added": "新增數",
    "AddedEvents": "新增事件數",
    "AfterExpires": "變更後到期",
    "AgeHours": "擷取年齡（小時）",
    "AlertId": "警示代碼",
    "AliasName": "別名",
    "AnswerPreview": "回答摘要",
    "AnswerSource": "回答來源",
    "AppMB": "應用程式記憶體（MB）",
    "ArticleCount": "條文數",
    "ArticleName": "條文名稱",
    "ArticleRecall": "條文召回率",
    "Articles": "條文數",
    "AuditEvents": "稽核事件數",
    "AuditId": "稽核編號",
    "AuditSnapshots": "稽核快照數",
    "AvgBatchMs": "平均批次耗時（毫秒）",
    "AvgCitesPerJudgment": "每判決平均引用數",
    "AvgMs": "平均耗時（毫秒）",
    "AvgPointsPerSec": "平均索引速度（點/秒）",
    "AvgSegments": "平均流程段數",
    "BaseUrl": "服務網址",
    "BatchAvgMs": "批次平均耗時（毫秒）",
    "BatchCount": "批次數",
    "BeforeExpires": "變更前到期",
    "BlockIO": "區塊讀寫",
    "BoltUrl": "Bolt 網址",
    "Branch": "分支",
    "BranchKey": "分支代碼",
    "BranchLabel": "分支名稱",
    "BuildCacheGB": "建置快取（GB）",
    "BuildMode": "建置模式",
    "Bytes": "位元組",
    "Caption": "階段說明",
    "CapturedAt": "擷取時間",
    "Cardinality": "關聯基數",
    "Category": "類別",
    "ChangeEvents": "變更事件數",
    "ChangeType": "變更類型",
    "ChangeTypeLabel": "變更類型名稱",
    "ChangedFieldsEvents": "欄位變更事件數",
    "ChangedFieldsText": "變更欄位",
    "CheckId": "檢查編號",
    "CheckKey": "檢查代碼",
    "CheckName": "檢查項目",
    "CheckedAt": "檢查時間",
    "CitationCount": "引用次數",
    "CitationRate": "引用判決比例",
    "CitationTotal": "引用總數",
    "CitationValidRate": "引用正確率",
    "CitedJudgments": "已引用判決數",
    "Cites": "引用次數",
    "ClassName": "類別名稱",
    "ClientAvgMs": "用戶端平均耗時（毫秒）",
    "ClientIpHash": "用戶端 IP 雜湊",
    "ClientRenderMs": "用戶端渲染耗時（毫秒）",
    "ClientSamples": "用戶端樣本數",
    "Code": "代碼",
    "Collection": "集合名稱",
    "CompletedCases": "完成題數",
    "CompletedSteps": "完成步驟數",
    "Component": "元件",
    "CompressedGB": "壓縮容量（GB）",
    "ContainerId": "容器代碼",
    "CountValue": "數量",
    "Court": "法院",
    "CoveragePercent": "覆蓋率",
    "CpuCores": "CPU 核心數",
    "CpuPercent": "CPU 使用率",
    "CreatedAt": "建立時間",
    "CreatedBy": "建立者",
    "CurrentDocuments": "現行文件數",
    "CurrentFlag": "現行狀態",
    "CurrentLawTotal": "現行法規命令總數",
    "CurrentSnapshots": "現行快照數",
    "DangerCount": "嚴重檢查數",
    "DateMax": "最新資料日",
    "DateMin": "最早資料日",
    "DeltaCount": "差異快照數",
    "DeltaId": "差異代碼",
    "DemoEffectiveEnabled": "展示模式有效",
    "DemoEffectiveFlag": "展示模式狀態",
    "DemoEffectiveInt": "展示模式有效值",
    "DemoExpiresAt": "展示模式到期",
    "DemoFeatures": "展示功能",
    "DemoReason": "展示模式原因",
    "DemoRequests": "展示請求數",
    "DemoStoredEnabled": "展示模式已儲存",
    "DemoStoredFlag": "儲存設定狀態",
    "DemoStoredVersion": "儲存設定版本",
    "DemoTokens": "展示權杖數",
    "DemoUpdatedAt": "展示模式更新時間",
    "Deprecated": "已棄用",
    "Description": "說明",
    "Detail": "明細",
    "Details": "詳細資訊",
    "DetectedAt": "偵測時間",
    "DimCode": "維度代碼",
    "DimLabel": "維度名稱",
    "Dimension": "向量維度",
    "DiskFreeGB": "磁碟可用（GB）",
    "DiskPercent": "磁碟使用率",
    "DiskTotalTB": "磁碟總容量（TB）",
    "DiskUsedTB": "磁碟已用（TB）",
    "DockerContainers": "Docker 容器數",
    "DockerDetail": "Docker 資訊",
    "DockerImagesGB": "Docker 映像（GB）",
    "DockerVolumesGB": "Docker 磁碟區（GB）",
    "DocumentCount": "文件數",
    "Domain": "資料域",
    "DomainCode": "資料域代碼",
    "DuplicateContentPct": "重複內容比例",
    "DuplicateContentRows": "重複內容列數",
    "DuplicateJidGroups": "重複 JID 群組數",
    "DuplicateJidRows": "重複 JID 列數",
    "DurationMs": "耗時（毫秒）",
    "DurationSec": "耗時（秒）",
    "EmbeddingModel": "向量模型",
    "EmbeddingModels": "向量模型清單",
    "EnabledCount": "啟用題數",
    "EndpointId": "端點代碼",
    "Evaluations": "評估數",
    "EventId": "事件編號",
    "EventType": "事件類型",
    "Experiments": "實驗數",
    "FailedCount": "失敗題數",
    "FailedStages": "失敗階段",
    "FailedSteps": "失敗步驟數",
    "FailureReason": "失敗原因",
    "FinancialJudgments": "金融判決數",
    "FinishedAt": "完成時間",
    "FlowAvgSegments": "流程平均段數",
    "FlowMaxSegments": "流程最大段數",
    "FlowModels": "流程模型",
    "FlowSegments": "流程段數",
    "FormattingFlag": "格式變更",
    "FormattingOnly": "僅格式變更",
    "Freshness": "新鮮度",
    "FreshnessRank": "新鮮度排序",
    "FromArchive": "來源封存",
    "FromClass": "來源類別",
    "FromLabel": "來源節點",
    "FrozenAt": "凍結時間",
    "Gap": "缺口數",
    "GeneratedAt": "產生時間",
    "GetCount": "唯讀端點數",
    "GroupKey": "群組代碼",
    "GroupLabel": "群組名稱",
    "HardDisabled": "強制停用",
    "HistoricalVersions": "歷史版本數",
    "Holdout": "留存題數",
    "HoldoutGaps": "留存缺口數",
    "HoldoutHoldout": "留存集題數",
    "HoldoutShared": "共用題數",
    "HoldoutStatus": "留存狀態",
    "Host": "主機",
    "HostId": "主機編號",
    "Hostname": "主機名稱",
    "IndexRecipe": "索引配方",
    "IndexRunCount": "索引建置次數",
    "IndexVersionId": "索引版本",
    "IndexedCount": "已索引數",
    "InfoCount": "資訊檢查數",
    "IsActive": "是否主要",
    "IsCurrent": "是否現行",
    "IsJudgment": "是否 Judgment",
    "IssueMonth": "期別月份",
    "ItemCount": "題數",
    "Jid": "判決字號",
    "JudgeEnabled": "是否啟用評審",
    "JudgeEnabledFlag": "評審狀態",
    "JudgeOverall": "評審總分",
    "JudgmentIndexPoints": "判決索引點數",
    "JudgmentIndexVersion": "判決索引版本",
    "JudgmentIndexed": "判決已索引數",
    "Judgments": "判決數",
    "KeyLabel": "鍵值名稱",
    "Kind": "類型",
    "KindLabel": "類型名稱",
    "Label": "名稱",
    "LabelZh": "中文名稱",
    "Last7Actionable": "近 7 日可行動數",
    "Last7Feedback": "近 7 日回饋數",
    "LastCountsText": "最近計數",
    "LastDurationSec": "最近耗時（秒）",
    "LastFinishedAt": "最近完成時間",
    "LastKind": "最近類型",
    "LastMessage": "最近訊息",
    "LastStatus": "最近狀態",
    "LastStatusLabel": "最近狀態名稱",
    "LastTitle": "最近標題",
    "LatencyMs": "延遲（毫秒）",
    "LatestArticleRecall": "最新條文召回率",
    "LatestAuditAt": "最新稽核時間",
    "LatestAuditOutcome": "最新稽核結果",
    "LatestAuditPath": "最新稽核路徑",
    "LatestBatchAvgMs": "最新批次平均（毫秒）",
    "LatestBatchCount": "最新批次數",
    "LatestCitationValidRate": "最新引用正確率",
    "LatestDurationMs": "最新耗時（毫秒）",
    "LatestDurationSec": "最新耗時（秒）",
    "LatestEventAt": "最新事件時間",
    "LatestEventId": "最新事件編號",
    "LatestIndexed": "最新索引點數",
    "LatestLabel": "最新測試名稱",
    "LatestLawRecall": "最新法規召回率",
    "LatestMonth": "最新月份",
    "LatestMonthAdded": "最新月份新增數",
    "LatestMonthModified": "最新月份修改數",
    "LatestMonthRemoved": "最新月份刪除數",
    "LatestP50Ms": "最新 P50（毫秒）",
    "LatestP95Ms": "最新 P95（毫秒）",
    "LatestPointsPerSec": "最新索引速度（點/秒）",
    "LatestRunId": "最新回合編號",
    "LatestSuccess": "最新成功題數",
    "LatestTotal": "最新總題數",
    "LawCount": "法規數",
    "LawName": "法規名稱",
    "LawRecall": "法規召回率",
    "LawsWithArticles": "含條文法規數",
    "Layer": "平台層",
    "LayerId": "層級代碼",
    "LayerLabel": "層級名稱",
    "LegalCurrentArticles": "現行法規條文數",
    "LegalGap": "法規索引落差",
    "LegalIndexPoints": "法規索引點數",
    "LegalIndexVersion": "法規索引版本",
    "LlmModel": "語言模型",
    "LlmModels": "語言模型清單",
    "Load1": "負載 1 分鐘",
    "Load15": "負載 15 分鐘",
    "Load5": "負載 5 分鐘",
    "LocalArchiveCount": "本機封存數",
    "LocalArchiveGB": "本機封存（GB）",
    "LocalSize": "本機檔案大小",
    "LocalVersion": "本機版本",
    "LongRunning": "長時間流程",
    "MatchRate": "匹配率",
    "MatchedRows": "匹配列數",
    "MatchedUniqueJids": "匹配唯一 JID 數",
    "MaxMs": "最大耗時（毫秒）",
    "MaxRiskScore": "最高風險分",
    "MeanMs": "平均耗時（毫秒）",
    "MemPercent": "記憶體使用率",
    "MemTotalGB": "記憶體總量（GB）",
    "MemUsedGB": "記憶體已用（GB）",
    "MemoryPercent": "記憶體使用率",
    "MemoryUsedMB": "記憶體使用（MB）",
    "Message": "訊息",
    "MetaNodes": "中繼節點數",
    "Method": "方法",
    "Metric": "指標",
    "MetricLabel": "指標名稱",
    "MetricText": "指標摘要",
    "MissingCourtRows": "缺法院列數",
    "MissingNormalizedRows": "缺正規化列數",
    "MissingPdfPct": "缺 PDF 比例",
    "MissingPdfRows": "缺 PDF 列數",
    "MissingTitleRows": "缺標題列數",
    "Model": "模型",
    "ModelsText": "可用模型",
    "Modified": "修改數",
    "ModifiedEvents": "修改事件數",
    "Module": "模組",
    "MonthsTracked": "追蹤月份數",
    "Name": "名稱",
    "NetIO": "網路讀寫",
    "NewCount": "新回饋數",
    "NodeLabel": "節點名稱",
    "NodeName": "容器名稱",
    "NodeTotal": "節點總數",
    "OkCount": "正常檢查數",
    "OpenIssues": "開放議題數",
    "OpencodeQueue": "Opencode 佇列數",
    "OpencodeRequested": "Opencode 請求數",
    "OrderCount": "命令數",
    "Outcome": "結果",
    "OutcomeLabel": "結果名稱",
    "P50Ms": "P50（毫秒）",
    "P95Ms": "P95（毫秒）",
    "Page": "對應頁面",
    "ParquetFiles": "Parquet 檔案數",
    "ParquetGB": "Parquet 容量（GB）",
    "PartOfRels": "歸屬關係數",
    "Path": "路徑",
    "PercentValue": "百分比",
    "PhysicalCollection": "實體集合",
    "Platform": "平台",
    "PlatformFull": "平台完整版本",
    "Points": "點數",
    "PointsPerSec": "索引速度（點/秒）",
    "Port": "連接埠",
    "PostCount": "POST 端點數",
    "PostgresCoverage": "PostgreSQL 覆蓋率",
    "PostgresJudgments": "PostgreSQL 判決數",
    "PostgresStorageGB": "PostgreSQL 儲存（GB）",
    "PreviousVersion": "前一版本",
    "PrimaryModel": "主要模型",
    "Priority": "優先順序",
    "ProblemCount": "問題數",
    "Process": "處理程序",
    "Processes": "行程數",
    "ProfileName": "環境名稱",
    "Program": "執行指令",
    "ProjectTotalGB": "專案總容量（GB）",
    "ProviderKey": "服務代碼",
    "Purpose": "用途",
    "PythonVersion": "Python 版本",
    "QbAccepted": "已接受題數",
    "QbBenchmarkReady": "可評測題數",
    "QbChangesRequested": "待修改題數",
    "QbPending": "待審題數",
    "QbTotal": "題庫總數",
    "QdrantCollections": "Qdrant 集合數",
    "QdrantImage": "Qdrant 映像",
    "QdrantVolumeGB": "Qdrant 容量（GB）",
    "Question": "問題",
    "RawArchiveCount": "原始封存數",
    "RawArchiveGB": "原始封存（GB）",
    "RawFiles": "原始檔案數",
    "RawJudgmentRows": "原始判決列數",
    "RawKey": "原始鍵值",
    "RawLawGB": "原始法規（GB）",
    "ReasonCount": "原因類別數",
    "Reasons": "風險原因",
    "RecordId": "紀錄編號",
    "Rel": "關係名稱",
    "RelId": "關係代碼",
    "RelLabel": "關係說明",
    "RelName": "關係名稱",
    "RelTotal": "關係總數",
    "RemoteSize": "遠端檔案大小",
    "Removed": "刪除數",
    "RemovedEvents": "刪除事件數",
    "RequestId": "請求編號",
    "RetentionDays": "保留天數",
    "RetiredAt": "退役時間",
    "RetrievalHits": "檢索命中數",
    "RetrievalStatus": "檢索狀態",
    "ReviewCandidates": "審查候選數",
    "ReviewId": "審查編號",
    "ReviewScanned": "已掃描次數",
    "ReviewStatus": "審查狀態",
    "ReviewStatusLabel": "審查狀態名稱",
    "RiskLevel": "風險等級",
    "RiskScore": "風險分數",
    "Role": "角色",
    "RowCount": "資料列數",
    "Rows": "總列數",
    "RunCount": "測試次數",
    "RunId": "回合編號",
    "RunNo": "回合序號",
    "SampleSize": "樣本數",
    "Satisfied": "滿意數",
    "ScanDurationMs": "掃描耗時（毫秒）",
    "ScannedCount": "掃描數",
    "Scope": "範圍",
    "Section": "區段",
    "SecurityEvents": "安全事件數",
    "SegmentKey": "流程段代碼",
    "Service": "服務",
    "ServiceId": "服務代碼",
    "ServiceName": "服務名稱",
    "Severity": "嚴重度",
    "SeverityLabel": "嚴重度名稱",
    "SeverityRank": "嚴重度排序",
    "Share": "占比",
    "SharePercent": "占比百分比",
    "Shared": "共用題數",
    "ShortTextRows": "短全文列數",
    "SiteApiBase": "站台 API",
    "SiteCheckedAt": "站台檢查時間",
    "SiteDeployEnabled": "允許部署",
    "SiteDeployScriptExists": "部署腳本存在",
    "SiteDeploymentStatus": "站台部署狀態",
    "SiteHttpStatus": "站台 HTTP 狀態",
    "SiteLocalBuildAt": "本機建置時間",
    "SiteLocalCommit": "本機提交",
    "SiteLocalSource": "本機來源",
    "SiteLocalStale": "本機過期",
    "SiteReachable": "站台可連線",
    "SiteRemoteBuildAt": "遠端建置時間",
    "SiteRemoteGitCommit": "遠端提交",
    "SiteRemoteSource": "遠端來源",
    "SiteStatus": "站台狀態",
    "SiteStatusLabel": "站台狀態名稱",
    "SiteUpdateAvailable": "站台可更新",
    "SiteUpdateInt": "站台更新值",
    "SiteUrl": "站台網址",
    "SizeGB": "容量（GB）",
    "SizeMB": "大小（MB）",
    "SizeText": "規模說明",
    "SkippedCount": "略過題數",
    "SkippedSteps": "略過步驟數",
    "SlowestMs": "最慢耗時（毫秒）",
    "SlowestName": "最慢項目",
    "Snapshots": "快照數",
    "SortOrder": "排序",
    "Source": "來源",
    "SourceCode": "來源代碼",
    "SourceLabel": "來源名稱",
    "SourceSystem": "來源系統",
    "Stage": "階段",
    "StageKey": "階段代碼",
    "StageLabel": "階段名稱",
    "StartedAt": "開始時間",
    "State": "狀態",
    "Status": "狀態",
    "StatusLabel": "狀態名稱",
    "StatusCode": "狀態碼",
    "StatusRank": "狀態排序",
    "StatusText": "狀態文字",
    "StepNo": "步驟編號",
    "StepTitle": "步驟名稱",
    "StorageKey": "儲存代碼",
    "StorageTotalGB": "儲存總容量（GB）",
    "SuccessCount": "成功題數",
    "SuccessRate": "成功率",
    "SuiteCount": "測試套件數",
    "SuiteId": "套件編號",
    "SuiteName": "套件名稱",
    "SwapPercent": "交換空間使用率",
    "TableName": "資料表名稱",
    "Tag": "標籤",
    "TechId": "技術代碼",
    "Technology": "技術名稱",
    "TestModeEnabled": "測試模式啟用",
    "TestModeFlag": "測試模式狀態",
    "TestModeInt": "測試模式值",
    "Tier": "等級",
    "Title": "標題",
    "ToArchive": "目標封存",
    "ToClass": "目標類別",
    "ToLabel": "目標節點",
    "TopArticle": "熱門條文",
    "TopLaw": "熱門法規",
    "Total": "總數",
    "TotalArticles": "條文節點數",
    "TotalCases": "總題數",
    "TotalChanges": "總變更數",
    "TotalCites": "引用總數",
    "TotalCount": "總數",
    "TotalJudgments": "判決節點數",
    "TotalLaws": "法規節點數",
    "TotalMs": "總耗時（毫秒）",
    "TotalSteps": "總步驟數",
    "TypeCode": "類型代碼",
    "UncitedJudgments": "未引用判決數",
    "UniqueJids": "唯一 JID 數",
    "UnreviewedReviews": "未審次數",
    "Unsatisfied": "不滿意數",
    "UnsatisfiedRate": "不滿意率",
    "UpdateAvailable": "可更新",
    "UpdateFlag": "更新狀態",
    "UpdatedAt": "更新時間",
    "UptimeHours": "執行時數",
    "Url": "網址",
    "ValidCount": "有效數",
    "Value": "數值",
    "ValueText": "數值摘要",
    "VectorCoverage": "向量覆蓋率",
    "VectorIndexed": "向量已索引數",
    "VectorSize": "向量維度",
    "VectorTotal": "向量總數",
    "Version": "版本",
    "VersionAfter": "變更後版本",
    "VersionBefore": "變更前版本",
    "VersionId": "版本編號",
    "WarningCount": "警告檢查數",
    "WhereLabel": "執行位置",
    "WorkflowCount": "流程數",
    "WorkflowId": "流程代碼",
    "WriteCount": "寫入端點數",
}

# ---------------------------------------------------------------------------
# DAX measures
# ---------------------------------------------------------------------------

def C(table: str, source_col: str) -> str:
    """DAX column reference using the model's Chinese display column name."""
    return f"'{table}'[{COLUMN_LABELS[source_col]}]"


def _m(table, name, expr, fmt=None):
    return (name, expr, fmt)


MEASURES: dict[str, list[tuple[str, str, str | None]]] = {
    "Snapshot": [
        _m("Snapshot", "資料域數", "COUNTROWS('Snapshot')", "#,##0"),
        _m("Snapshot", "正常域數", f"CALCULATE(COUNTROWS('Snapshot'), {C('Snapshot', 'Freshness')} = \"正常\")", "#,##0"),
        _m("Snapshot", "注意域數", f"CALCULATE(COUNTROWS('Snapshot'), {C('Snapshot', 'Freshness')} = \"注意\")", "#,##0"),
        _m("Snapshot", "過期域數", f"CALCULATE(COUNTROWS('Snapshot'), {C('Snapshot', 'Freshness')} = \"過期\")", "#,##0"),
        _m("Snapshot", "平均擷取年齡", f"AVERAGE({C('Snapshot', 'AgeHours')})", "0.00"),
    ],
    "Alert": [
        _m("Alert", "警示總數", "COUNTROWS('Alert')", "#,##0"),
        _m("Alert", "嚴重警示數", f"CALCULATE(COUNTROWS('Alert'), {C('Alert', 'Severity')} = \"嚴重\")", "#,##0"),
        _m("Alert", "警告警示數", f"CALCULATE(COUNTROWS('Alert'), {C('Alert', 'Severity')} = \"警告\")", "#,##0"),
        _m("Alert", "待處理警示數", f"CALCULATE(COUNTROWS('Alert'), {C('Alert', 'Status')} = \"待處理\")", "#,##0"),
    ],
    "ServiceHealth": [
        _m("ServiceHealth", "服務總數", "COUNTROWS('ServiceHealth')", "#,##0"),
        _m("ServiceHealth", "服務正常數", f"CALCULATE(COUNTROWS('ServiceHealth'), {C('ServiceHealth', 'Status')} = \"正常\")", "#,##0"),
        _m("ServiceHealth", "服務降級數", f"CALCULATE(COUNTROWS('ServiceHealth'), {C('ServiceHealth', 'Status')} = \"降級\")", "#,##0"),
        _m("ServiceHealth", "服務異常數", f"CALCULATE(COUNTROWS('ServiceHealth'), {C('ServiceHealth', 'Status')} = \"異常\")", "#,##0"),
        _m("ServiceHealth", "平均服務延遲", f"AVERAGE({C('ServiceHealth', 'LatencyMs')})", "0.0"),
    ],
    "QualityStats": [
        _m("QualityStats", "品質掃描列數", f"SUM({C('QualityStats', 'Rows')})", "#,##0"),
        _m("QualityStats", "品質唯一JID數", f"SUM({C('QualityStats', 'UniqueJids')})", "#,##0"),
        _m("QualityStats", "品質重複JID列數", f"SUM({C('QualityStats', 'DuplicateJidRows')})", "#,##0"),
        _m("QualityStats", "品質缺法院列數", f"SUM({C('QualityStats', 'MissingCourtRows')})", "#,##0"),
        _m("QualityStats", "品質缺PDF比例", f"SUM({C('QualityStats', 'MissingPdfPct')})", "0.00%"),
        _m("QualityStats", "品質匹配率", f"SUM({C('QualityStats', 'MatchRate')})", "0.00%"),
        _m("QualityStats", "品質向量覆蓋率", f"SUM({C('QualityStats', 'VectorCoverage')})", "0.00%"),
        _m("QualityStats", "品質警告數", f"SUM({C('QualityStats', 'WarningCount')})", "#,##0"),
        _m("QualityStats", "品質嚴重數", f"SUM({C('QualityStats', 'DangerCount')})", "#,##0"),
    ],
    "QualityCheck": [
        _m("QualityCheck", "品質檢查項目數", "COUNTROWS('QualityCheck')", "#,##0"),
        _m("QualityCheck", "品質嚴重項目數", f"CALCULATE(COUNTROWS('QualityCheck'), {C('QualityCheck', 'SeverityLabel')} = \"嚴重\")", "#,##0"),
        _m("QualityCheck", "品質警告項目數", f"CALCULATE(COUNTROWS('QualityCheck'), {C('QualityCheck', 'SeverityLabel')} = \"警告\")", "#,##0"),
        _m("QualityCheck", "品質正常項目數", f"CALCULATE(COUNTROWS('QualityCheck'), {C('QualityCheck', 'SeverityLabel')} = \"正常\")", "#,##0"),
    ],
    "QualityCourt": [
        _m("QualityCourt", "法院列數", f"SUM({C('QualityCourt', 'Value')})", "#,##0"),
    ],
    "QualityLaw": [
        _m("QualityLaw", "法規列數", f"SUM({C('QualityLaw', 'Value')})", "#,##0"),
    ],
    "QualityTitle": [
        _m("QualityTitle", "標題列數", f"SUM({C('QualityTitle', 'Value')})", "#,##0"),
    ],
    "QualityYear": [
        _m("QualityYear", "年度列數", f"SUM({C('QualityYear', 'Value')})", "#,##0"),
    ],
    "AssetSummary": [
        _m("AssetSummary", "判決索引總點數", f"SUM({C('AssetSummary', 'JudgmentIndexPoints')})", "#,##0"),
        _m("AssetSummary", "法規索引總點數", f"SUM({C('AssetSummary', 'LegalIndexPoints')})", "#,##0"),
        _m("AssetSummary", "法規索引落差數", f"SUM({C('AssetSummary', 'LegalGap')})", "#,##0"),
        _m("AssetSummary", "現行法規條文總數", f"SUM({C('AssetSummary', 'LegalCurrentArticles')})", "#,##0"),
        _m("AssetSummary", "原始封存容量GB", f"SUM({C('AssetSummary', 'RawArchiveGB')})", "0.0"),
        _m("AssetSummary", "儲存總容量GB", f"SUM({C('AssetSummary', 'StorageTotalGB')})", "0.00"),
        _m("AssetSummary", "原始判決列總數", f"SUM({C('AssetSummary', 'RawJudgmentRows')})", "#,##0"),
        _m("AssetSummary", "金融判決總數", f"SUM({C('AssetSummary', 'FinancialJudgments')})", "#,##0"),
    ],
    "IndexVersion": [
        _m("IndexVersion", "判決索引版本數", "COUNTROWS('IndexVersion')", "#,##0"),
        _m("IndexVersion", "判決索引啟用數", f"CALCULATE(COUNTROWS('IndexVersion'), {C('IndexVersion', 'StatusLabel')} = \"啟用\")", "#,##0"),
        _m("IndexVersion", "判決索引覆蓋率", f"CALCULATE(MAX({C('IndexVersion', 'CoveragePercent')}), {C('IndexVersion', 'StatusLabel')} = \"啟用\")", "0.0%"),
    ],
    "LegalIndexVersion": [
        _m("LegalIndexVersion", "法規索引版本數", "COUNTROWS('LegalIndexVersion')", "#,##0"),
        _m("LegalIndexVersion", "法規索引啟用數", f"CALCULATE(COUNTROWS('LegalIndexVersion'), {C('LegalIndexVersion', 'StatusLabel')} = \"啟用\")", "#,##0"),
        _m("LegalIndexVersion", "法規索引建立中數", f"CALCULATE(COUNTROWS('LegalIndexVersion'), {C('LegalIndexVersion', 'StatusLabel')} = \"建立中\")", "#,##0"),
        _m("LegalIndexVersion", "法規索引覆蓋率", f"CALCULATE(MAX({C('LegalIndexVersion', 'CoveragePercent')}), {C('LegalIndexVersion', 'StatusLabel')} = \"啟用\")", "0.0%"),
    ],
    "QdrantCollection": [
        _m("QdrantCollection", "Qdrant集合總數", "COUNTROWS('QdrantCollection')", "#,##0"),
        _m("QdrantCollection", "Qdrant總點數", f"SUM({C('QdrantCollection', 'Points')})", "#,##0"),
        _m("QdrantCollection", "Qdrant現行集合數", f"CALCULATE(COUNTROWS('QdrantCollection'), {C('QdrantCollection', 'IsCurrent')} = TRUE())", "#,##0"),
    ],
    "IndexBuildRun": [
        _m("IndexBuildRun", "索引建置回合數", "COUNTROWS('IndexBuildRun')", "#,##0"),
        _m("IndexBuildRun", "索引建置成功數", f"CALCULATE(COUNTROWS('IndexBuildRun'), {C('IndexBuildRun', 'StatusLabel')} = \"成功\")", "#,##0"),
        _m("IndexBuildRun", "索引建置最高速度", f"MAX({C('IndexBuildRun', 'PointsPerSec')})", "#,##0.00"),
        _m("IndexBuildRun", "索引建置平均速度", f"AVERAGE({C('IndexBuildRun', 'PointsPerSec')})", "#,##0.00"),
    ],
    "StatusStage": [
        _m("StatusStage", "狀態階段數", "COUNTROWS('StatusStage')", "#,##0"),
        _m("StatusStage", "階段成功數", f"CALCULATE(COUNTROWS('StatusStage'), {C('StatusStage', 'Status')} = \"success\")", "#,##0"),
        _m("StatusStage", "階段失敗數", f"CALCULATE(COUNTROWS('StatusStage'), {C('StatusStage', 'Status')} = \"failed\")", "#,##0"),
        _m("StatusStage", "階段總耗時毫秒", f"SUM({C('StatusStage', 'DurationMs')})", "#,##0"),
    ],
    "Workflow": [
        _m("Workflow", "工作流程總數", "COUNTROWS('Workflow')", "#,##0"),
        _m("Workflow", "長時間流程數", f"CALCULATE(COUNTROWS('Workflow'), {C('Workflow', 'LongRunning')} = TRUE())", "#,##0"),
    ],
    "BranchStatus": [
        _m("BranchStatus", "分支總數", "COUNTROWS('BranchStatus')", "#,##0"),
    ],
    "RecentRun": [
        _m("RecentRun", "近期執行筆數", "COUNTROWS('RecentRun')", "#,##0"),
        _m("RecentRun", "近期執行成功數", f"CALCULATE(COUNTROWS('RecentRun'), {C('RecentRun', 'StatusLabel')} = \"成功\")", "#,##0"),
        _m("RecentRun", "近期執行失敗數", f"CALCULATE(COUNTROWS('RecentRun'), {C('RecentRun', 'StatusLabel')} = \"失敗\")", "#,##0"),
    ],
    "UpdateSource": [
        _m("UpdateSource", "更新來源總數", "COUNTROWS('UpdateSource')", "#,##0"),
        _m("UpdateSource", "可更新來源數", f"CALCULATE(COUNTROWS('UpdateSource'), {C('UpdateSource', 'UpdateAvailable')} = TRUE())", "#,##0"),
    ],
    "DataCheck": [
        _m("DataCheck", "資料檢查項目數", "COUNTROWS('DataCheck')", "#,##0"),
        _m("DataCheck", "資料檢查正常數", f"CALCULATE(COUNTROWS('DataCheck'), {C('DataCheck', 'Status')} = \"ok\")", "#,##0"),
        _m("DataCheck", "資料檢查異常數", f"CALCULATE(COUNTROWS('DataCheck'), {C('DataCheck', 'Status')} <> \"ok\")", "#,##0"),
    ],
    "IndexStage": [
        _m("IndexStage", "索引階段數", "COUNTROWS('IndexStage')", "#,##0"),
        _m("IndexStage", "索引階段成功數", f"CALCULATE(COUNTROWS('IndexStage'), {C('IndexStage', 'Status')} = \"success\")", "#,##0"),
        _m("IndexStage", "索引階段總耗時毫秒", f"SUM({C('IndexStage', 'DurationMs')})", "#,##0"),
    ],
    "VersionSummary": [
        _m("VersionSummary", "判決快照總數", f"SUM({C('VersionSummary', 'Snapshots')})", "#,##0"),
        _m("VersionSummary", "變更事件總數", f"SUM({C('VersionSummary', 'ChangeEvents')})", "#,##0"),
        _m("VersionSummary", "新增事件總數", f"SUM({C('VersionSummary', 'AddedEvents')})", "#,##0"),
        _m("VersionSummary", "追蹤月份總數", f"SUM({C('VersionSummary', 'MonthsTracked')})", "#,##0"),
        _m("VersionSummary", "稽核事件總數", f"SUM({C('VersionSummary', 'AuditEvents')})", "#,##0"),
        _m("VersionSummary", "最新事件最大編號", f"SUM({C('VersionSummary', 'LatestEventId')})", "#,##0"),
        _m("VersionSummary", "最新月份新增總數", f"SUM({C('VersionSummary', 'LatestMonthAdded')})", "#,##0"),
        _m("VersionSummary", "歷史版本總數", f"SUM({C('VersionSummary', 'HistoricalVersions')})", "#,##0"),
        _m("VersionSummary", "差異快照總數", f"SUM({C('VersionSummary', 'DeltaCount')})", "#,##0"),
    ],
    "VersionType": [
        _m("VersionType", "版本事件總數", f"SUM({C('VersionType', 'CountValue')})", "#,##0"),
        _m("VersionType", "新增變更總數", f"CALCULATE(SUM({C('VersionType', 'CountValue')}), {C('VersionType', 'TypeCode')} = \"added\")", "#,##0"),
    ],
    "VersionMonth": [
        _m("VersionMonth", "月份變更合計", f"SUM({C('VersionMonth', 'TotalChanges')})", "#,##0"),
    ],
    "VersionDeltaTop": [
        _m("VersionDeltaTop", "差異快照筆數", "COUNTROWS('VersionDeltaTop')", "#,##0"),
        _m("VersionDeltaTop", "最大月份變更", f"MAX({C('VersionDeltaTop', 'TotalChanges')})", "#,##0"),
    ],
    "VersionEvent": [
        _m("VersionEvent", "近期事件筆數", "COUNTROWS('VersionEvent')", "#,##0"),
    ],
    "VersionMetric": [],
    "LegalIndexMetric": [],
    "SystemMetric": [],
    "FeedbackSummary": [
        _m("FeedbackSummary", "回饋總數", f"SUM({C('FeedbackSummary', 'Total')})", "#,##0"),
        _m("FeedbackSummary", "滿意總數", f"SUM({C('FeedbackSummary', 'Satisfied')})", "#,##0"),
        _m("FeedbackSummary", "不滿意總數", f"SUM({C('FeedbackSummary', 'Unsatisfied')})", "#,##0"),
        _m("FeedbackSummary", "整體不滿意率", f"SUM({C('FeedbackSummary', 'UnsatisfiedRate')})", "0.0%"),
        _m("FeedbackSummary", "近7日回饋數", f"SUM({C('FeedbackSummary', 'Last7Feedback')})", "#,##0"),
        _m("FeedbackSummary", "待審查候選數", f"SUM({C('FeedbackSummary', 'ReviewCandidates')})", "#,##0"),
        _m("FeedbackSummary", "候選最高風險分", f"SUM({C('FeedbackSummary', 'MaxRiskScore')})", "#,##0"),
        _m("FeedbackSummary", "累計未審次數", f"SUM({C('FeedbackSummary', 'UnreviewedReviews')})", "#,##0"),
        _m("FeedbackSummary", "累計開放議題數", f"SUM({C('FeedbackSummary', 'OpenIssues')})", "#,##0"),
        _m("FeedbackSummary", "回饋評估數", f"SUM({C('FeedbackSummary', 'Evaluations')})", "#,##0"),
    ],
    "FeedbackReason": [
        _m("FeedbackReason", "原因回饋合計", f"SUM({C('FeedbackReason', 'CountValue')})", "#,##0"),
        _m("FeedbackReason", "回饋原因類別數", "COUNTROWS('FeedbackReason')", "#,##0"),
    ],
    "FeedbackMetric": [],
    "ReviewCandidate": [
        _m("ReviewCandidate", "候選總數", "COUNTROWS('ReviewCandidate')", "#,##0"),
        _m("ReviewCandidate", "高風險候選數", f"CALCULATE(COUNTROWS('ReviewCandidate'), {C('ReviewCandidate', 'RiskLevel')} = \"高\")", "#,##0"),
        _m("ReviewCandidate", "中風險候選數", f"CALCULATE(COUNTROWS('ReviewCandidate'), {C('ReviewCandidate', 'RiskLevel')} = \"中\")", "#,##0"),
        _m("ReviewCandidate", "平均風險分", f"AVERAGE({C('ReviewCandidate', 'RiskScore')})", "0.0"),
    ],
    "QuestionBankStat": [
        _m("QuestionBankStat", "題庫題目總數", f"SUM({C('QuestionBankStat', 'CountValue')})", "#,##0"),
        _m("QuestionBankStat", "題庫題數", f"SUM({C('QuestionBankStat', 'CountValue')})", "#,##0"),
        _m("QuestionBankStat", "接受題目總數", f"CALCULATE(SUM({C('QuestionBankStat', 'CountValue')}), {C('QuestionBankStat', 'StatusCode')} = \"accepted\")", "#,##0"),
        _m("QuestionBankStat", "待修改總數", f"CALCULATE(SUM({C('QuestionBankStat', 'CountValue')}), {C('QuestionBankStat', 'StatusCode')} = \"changes_requested\")", "#,##0"),
        _m("QuestionBankStat", "待審核總數", f"CALCULATE(SUM({C('QuestionBankStat', 'CountValue')}), {C('QuestionBankStat', 'StatusCode')} = \"pending_review\")", "#,##0"),
    ],
    "QuestionBankTag": [
        _m("QuestionBankTag", "題庫標籤數", "COUNTROWS('QuestionBankTag')", "#,##0"),
        _m("QuestionBankTag", "標籤題數合計", f"SUM({C('QuestionBankTag', 'CountValue')})", "#,##0"),
    ],
    "HoldoutCoverage": [
        _m("HoldoutCoverage", "留存維度數", f"DISTINCTCOUNT({C('HoldoutCoverage', 'DimCode')})", "#,##0"),
        _m("HoldoutCoverage", "留存共用數", f"SUM({C('HoldoutCoverage', 'Shared')})", "#,##0"),
        _m("HoldoutCoverage", "留存集題數合計", f"SUM({C('HoldoutCoverage', 'Holdout')})", "#,##0"),
        _m("HoldoutCoverage", "留存缺口總數", f"SUM({C('HoldoutCoverage', 'Gap')})", "#,##0"),
    ],
    "BenchmarkSummary": [
        _m("BenchmarkSummary", "基準測試次數", f"SUM({C('BenchmarkSummary', 'RunCount')})", "#,##0"),
        _m("BenchmarkSummary", "最新評測總題數", f"SUM({C('BenchmarkSummary', 'LatestTotal')})", "#,##0"),
        _m("BenchmarkSummary", "最新評測法規召回率", f"SUM({C('BenchmarkSummary', 'LatestLawRecall')})", "0.0%"),
        _m("BenchmarkSummary", "最新評測條文召回率", f"SUM({C('BenchmarkSummary', 'LatestArticleRecall')})", "0.0%"),
        _m("BenchmarkSummary", "最新評測引用正確率", f"SUM({C('BenchmarkSummary', 'LatestCitationValidRate')})", "0.0%"),
        _m("BenchmarkSummary", "最新P50毫秒", f"SUM({C('BenchmarkSummary', 'LatestP50Ms')})", "#,##0"),
        _m("BenchmarkSummary", "最新P95毫秒", f"SUM({C('BenchmarkSummary', 'LatestP95Ms')})", "#,##0"),
        _m("BenchmarkSummary", "留存缺口題數", f"SUM({C('BenchmarkSummary', 'HoldoutGaps')})", "#,##0"),
        _m("BenchmarkSummary", "可評測題目總數", f"SUM({C('BenchmarkSummary', 'QbBenchmarkReady')})", "#,##0"),
    ],
    "BenchmarkRun": [
        _m("BenchmarkRun", "基準測試回合數", "COUNTROWS('BenchmarkRun')", "#,##0"),
        _m("BenchmarkRun", "基準測試成功回合數", f"CALCULATE(COUNTROWS('BenchmarkRun'), {C('BenchmarkRun', 'StatusLabel')} = \"成功\")", "#,##0"),
        _m("BenchmarkRun", "基準平均法規召回率", f"AVERAGE({C('BenchmarkRun', 'LawRecall')})", "0.0%"),
        _m("BenchmarkRun", "基準平均條文召回率", f"AVERAGE({C('BenchmarkRun', 'ArticleRecall')})", "0.0%"),
        _m("BenchmarkRun", "基準平均引用正確率", f"AVERAGE({C('BenchmarkRun', 'CitationValidRate')})", "0.0%"),
        _m("BenchmarkRun", "基準平均P50毫秒", f"AVERAGE({C('BenchmarkRun', 'P50Ms')})", "#,##0"),
    ],
    "BenchmarkStage": [
        _m("BenchmarkStage", "基準階段數", "COUNTROWS('BenchmarkStage')", "#,##0"),
        _m("BenchmarkStage", "基準階段平均耗時", f"AVERAGE({C('BenchmarkStage', 'MeanMs')})", "#,##0.0"),
    ],
    "BenchmarkSuite": [
        _m("BenchmarkSuite", "評測套件總數", "COUNTROWS('BenchmarkSuite')", "#,##0"),
    ],
    "PerformanceSummary": [
        _m("PerformanceSummary", "效能紀錄總數", f"SUM({C('PerformanceSummary', 'Total')})", "#,##0"),
        _m("PerformanceSummary", "平均成功率", f"SUM({C('PerformanceSummary', 'SuccessRate')})", "0.0%"),
        _m("PerformanceSummary", "平均耗時毫秒", f"SUM({C('PerformanceSummary', 'AvgMs')})", "#,##0"),
        _m("PerformanceSummary", "P95耗時毫秒", f"SUM({C('PerformanceSummary', 'P95Ms')})", "#,##0"),
        _m("PerformanceSummary", "最新索引速度", f"SUM({C('PerformanceSummary', 'LatestPointsPerSec')})", "#,##0.00"),
        _m("PerformanceSummary", "最新索引總點數", f"SUM({C('PerformanceSummary', 'LatestIndexed')})", "#,##0"),
        _m("PerformanceSummary", "建置回合總數", f"SUM({C('PerformanceSummary', 'IndexRunCount')})", "#,##0"),
        _m("PerformanceSummary", "平均索引速度", f"SUM({C('PerformanceSummary', 'AvgPointsPerSec')})", "#,##0.00"),
        _m("PerformanceSummary", "用戶端平均毫秒", f"SUM({C('PerformanceSummary', 'ClientAvgMs')})", "#,##0"),
    ],
    "PerformanceEndpoint": [
        _m("PerformanceEndpoint", "效能端點數", "COUNTROWS('PerformanceEndpoint')", "#,##0"),
        _m("PerformanceEndpoint", "端點呼叫合計", f"SUM({C('PerformanceEndpoint', 'Value')})", "#,##0"),
    ],
    "PerformanceRecord": [
        _m("PerformanceRecord", "效能紀錄筆數", "COUNTROWS('PerformanceRecord')", "#,##0"),
        _m("PerformanceRecord", "效能成功筆數", f"CALCULATE(COUNTROWS('PerformanceRecord'), {C('PerformanceRecord', 'Status')} = \"success\")", "#,##0"),
        _m("PerformanceRecord", "平均請求毫秒", f"AVERAGE({C('PerformanceRecord', 'DurationMs')})", "#,##0.0"),
    ],
    "PerformanceSegment": [
        _m("PerformanceSegment", "流程段種類數", "COUNTROWS('PerformanceSegment')", "#,##0"),
        _m("PerformanceSegment", "流程段呼叫合計", f"SUM({C('PerformanceSegment', 'CountValue')})", "#,##0"),
        _m("PerformanceSegment", "流程段平均毫秒", f"AVERAGE({C('PerformanceSegment', 'AvgMs')})", "#,##0.0"),
    ],
    "LlmProvider": [
        _m("LlmProvider", "模型端點數", "COUNTROWS('LlmProvider')", "#,##0"),
        _m("LlmProvider", "模型端點正常數", f"CALCULATE(COUNTROWS('LlmProvider'), {C('LlmProvider', 'Status')} = \"正常\")", "#,##0"),
        _m("LlmProvider", "模型端點降級數", f"CALCULATE(COUNTROWS('LlmProvider'), {C('LlmProvider', 'Status')} = \"降級\")", "#,##0"),
        _m("LlmProvider", "模型端點啟用數", f"CALCULATE(COUNTROWS('LlmProvider'), {C('LlmProvider', 'Active')} = TRUE())", "#,##0"),
    ],
    "LlamaHost": [
        _m("LlamaHost", "推論主機數", "COUNTROWS('LlamaHost')", "#,##0"),
        _m("LlamaHost", "推論主機正常數", f"CALCULATE(COUNTROWS('LlamaHost'), {C('LlamaHost', 'Status')} = \"正常\")", "#,##0"),
    ],
    "SystemSummary": [
        _m("SystemSummary", "CPU使用率", f"SUM({C('SystemSummary', 'CpuPercent')})", "0.0%"),
        _m("SystemSummary", "系統記憶體使用率", f"SUM({C('SystemSummary', 'MemPercent')})", "0.0%"),
        _m("SystemSummary", "系統磁碟使用率", f"SUM({C('SystemSummary', 'DiskPercent')})", "0.0%"),
        _m("SystemSummary", "專案容量GB", f"SUM({C('SystemSummary', 'ProjectTotalGB')})", "0.00"),
        _m("SystemSummary", "Docker容器數", f"SUM({C('SystemSummary', 'DockerContainers')})", "#,##0"),
        _m("SystemSummary", "PostgreSQL儲存GB", f"SUM({C('SystemSummary', 'PostgresStorageGB')})", "0.00"),
        _m("SystemSummary", "磁碟可用GB", f"SUM({C('SystemSummary', 'DiskFreeGB')})", "0.0"),
    ],
    "DockerContainer": [
        _m("DockerContainer", "容器總數", "COUNTROWS('DockerContainer')", "#,##0"),
        _m("DockerContainer", "執行中容器數", f"CALCULATE(COUNTROWS('DockerContainer'), {C('DockerContainer', 'State')} = \"running\")", "#,##0"),
        _m("DockerContainer", "容器記憶體合計MB", f"SUM({C('DockerContainer', 'MemoryUsedMB')})", "#,##0.0"),
    ],
    "DatabaseTable": [
        _m("DatabaseTable", "資料表總數", "COUNTROWS('DatabaseTable')", "#,##0"),
        _m("DatabaseTable", "資料表容量合計GB", f"SUM({C('DatabaseTable', 'SizeGB')})", "0.00"),
        _m("DatabaseTable", "最大資料表GB", f"MAX({C('DatabaseTable', 'SizeGB')})", "0.00"),
    ],
    "StorageVolume": [
        _m("StorageVolume", "儲存卷數", "COUNTROWS('StorageVolume')", "#,##0"),
        _m("StorageVolume", "儲存卷容量合計GB", f"SUM({C('StorageVolume', 'SizeGB')})", "0.00"),
    ],
    "GraphSummary": [
        _m("GraphSummary", "圖譜判決節點數", f"SUM({C('GraphSummary', 'TotalJudgments')})", "#,##0"),
        _m("GraphSummary", "圖譜引用判決比例", f"SUM({C('GraphSummary', 'CitationRate')})", "0.00%"),
        _m("GraphSummary", "圖譜法規節點數", f"SUM({C('GraphSummary', 'TotalLaws')})", "#,##0"),
        _m("GraphSummary", "圖譜條文節點數", f"SUM({C('GraphSummary', 'TotalArticles')})", "#,##0"),
        _m("GraphSummary", "圖譜引用總數", f"SUM({C('GraphSummary', 'TotalCites')})", "#,##0"),
        _m("GraphSummary", "圖譜關係總數", f"SUM({C('GraphSummary', 'RelTotal')})", "#,##0"),
        _m("GraphSummary", "圖譜節點總數", f"SUM({C('GraphSummary', 'NodeTotal')})", "#,##0"),
    ],
    "GraphLabel": [
        _m("GraphLabel", "圖譜節點標籤數", "COUNTROWS('GraphLabel')", "#,##0"),
        _m("GraphLabel", "圖譜節點合計", f"SUM({C('GraphLabel', 'CountValue')})", "#,##0"),
    ],
    "GraphRelationship": [
        _m("GraphRelationship", "圖譜關係類型數", "COUNTROWS('GraphRelationship')", "#,##0"),
        _m("GraphRelationship", "圖譜關係合計", f"SUM({C('GraphRelationship', 'CountValue')})", "#,##0"),
    ],
    "GraphTopLaw": [
        _m("GraphTopLaw", "法規引用合計", f"SUM({C('GraphTopLaw', 'Cites')})", "#,##0"),
        _m("GraphTopLaw", "法規條文合計", f"SUM({C('GraphTopLaw', 'Articles')})", "#,##0"),
        _m("GraphTopLaw", "法規判決合計", f"SUM({C('GraphTopLaw', 'Judgments')})", "#,##0"),
    ],
    "GraphTopArticle": [
        _m("GraphTopArticle", "條文引用合計", f"SUM({C('GraphTopArticle', 'Cites')})", "#,##0"),
    ],
    "GraphLawSize": [
        _m("GraphLawSize", "法規條文規模合計", f"SUM({C('GraphLawSize', 'Articles')})", "#,##0"),
    ],
    "OntologyClass": [
        _m("OntologyClass", "本體類別數", "COUNTROWS('OntologyClass')", "#,##0"),
        _m("OntologyClass", "本體實例合計", f"SUM({C('OntologyClass', 'CountValue')})", "#,##0"),
    ],
    "OntologyRelationship": [
        _m("OntologyRelationship", "本體關係類型數", "COUNTROWS('OntologyRelationship')", "#,##0"),
        _m("OntologyRelationship", "本體關係實例合計", f"SUM({C('OntologyRelationship', 'CountValue')})", "#,##0"),
    ],
    "GraphProfile": [
        _m("GraphProfile", "圖譜環境數", "COUNTROWS('GraphProfile')", "#,##0"),
    ],
    "ArchitectureNode": [
        _m("ArchitectureNode", "架構節點數", "COUNTROWS('ArchitectureNode')", "#,##0"),
    ],
    "ApiEndpoint": [
        _m("ApiEndpoint", "API端點總數", "COUNTROWS('ApiEndpoint')", "#,##0"),
        _m("ApiEndpoint", "API唯讀端點數", f"CALCULATE(COUNTROWS('ApiEndpoint'), {C('ApiEndpoint', 'Method')} = \"GET\")", "#,##0"),
        _m("ApiEndpoint", "API寫入端點數", f"CALCULATE(COUNTROWS('ApiEndpoint'), {C('ApiEndpoint', 'Method')} <> \"GET\")", "#,##0"),
        _m("ApiEndpoint", "API已棄用端點數", f"CALCULATE(COUNTROWS('ApiEndpoint'), {C('ApiEndpoint', 'Deprecated')} = TRUE())", "#,##0"),
    ],
    "ApiGroup": [
        _m("ApiGroup", "API群組數", "COUNTROWS('ApiGroup')", "#,##0"),
        _m("ApiGroup", "API群組端點合計", f"SUM({C('ApiGroup', 'CountValue')})", "#,##0"),
    ],
    "ApiGroupTop": [
        _m("ApiGroupTop", "API群組Top端點合計", f"SUM({C('ApiGroupTop', 'CountValue')})", "#,##0"),
    ],
    "TechStack": [
        _m("TechStack", "技術項目數", "COUNTROWS('TechStack')", "#,##0"),
    ],
    "ModelTableInfo": [
        _m("ModelTableInfo", "模型資料表數", "COUNTROWS('ModelTableInfo')", "#,##0"),
        _m("ModelTableInfo", "模型資料列總數", f"SUM({C('ModelTableInfo', 'RowCount')})", "#,##0"),
    ],
    "RefreshGuide": [
        _m("RefreshGuide", "更新指引步驟數", "COUNTROWS('RefreshGuide')", "#,##0"),
    ],
    "AdminState": [
        _m("AdminState", "站台HTTP狀態", f"SUM({C('AdminState', 'SiteHttpStatus')})", "#,##0"),
        _m("AdminState", "站台可更新值", f"SUM({C('AdminState', 'SiteUpdateInt')})", "#,##0"),
        _m("AdminState", "展示模式有效旗標", f"SUM({C('AdminState', 'DemoEffectiveInt')})", "#,##0"),
        _m("AdminState", "安全事件總數", f"SUM({C('AdminState', 'SecurityEvents')})", "#,##0"),
        _m("AdminState", "安全稽核保留天數", f"SUM({C('AdminState', 'RetentionDays')})", "#,##0"),
        _m("AdminState", "測試模式旗標", f"SUM({C('AdminState', 'TestModeInt')})", "#,##0"),
    ],
    "AdminMetric": [],
    "AdminAuditEvent": [
        _m("AdminAuditEvent", "管理稽核筆數", "COUNTROWS('AdminAuditEvent')", "#,##0"),
    ],
    "SecurityAuditEvent": [
        _m("SecurityAuditEvent", "安全稽核總數", "COUNTROWS('SecurityAuditEvent')", "#,##0"),
        _m("SecurityAuditEvent", "安全稽核成功數", f"CALCULATE(COUNTROWS('SecurityAuditEvent'), {C('SecurityAuditEvent', 'Outcome')} = \"success\")", "#,##0"),
        _m("SecurityAuditEvent", "安全稽核失敗數", f"CALCULATE(COUNTROWS('SecurityAuditEvent'), {C('SecurityAuditEvent', 'Outcome')} <> \"success\")", "#,##0"),
    ],
    "TestRun": [
        _m("TestRun", "系統測試回合數", "COUNTROWS('TestRun')", "#,##0"),
        _m("TestRun", "系統測試成功回合數", f"CALCULATE(COUNTROWS('TestRun'), {C('TestRun', 'StatusLabel')} = \"成功\")", "#,##0"),
        _m("TestRun", "系統測試部分成功數", f"CALCULATE(COUNTROWS('TestRun'), {C('TestRun', 'StatusLabel')} = \"部分成功\")", "#,##0"),
    ],
}

# ---------------------------------------------------------------------------
# TMDL generation
# ---------------------------------------------------------------------------

PBIP = DEFAULT_OUT


def lineage(key: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"judgment-monitor-powerbi:{key}"))


def m_string(value: str) -> str:
    if "#(" in value:
        raise SystemExit(f"unsupported M escape sequence in value: {value[:60]!r}")
    value = (
        value.replace("\r", "#(cr)")
        .replace("\n", "#(lf)")
        .replace("\t", "#(tab)")
    )
    return '"' + value.replace('"', '""') + '"'


def m_number(value: float) -> str:
    if value != value or value in (float("inf"), float("-inf")):
        raise SystemExit("non-finite float in snapshot")
    s = format(value, ".12f").rstrip("0")
    if s.endswith("."):
        s += "0"
    if "." not in s:
        s += ".0"
    if s.startswith("."):
        s = "0" + s
    elif s.startswith("-."):
        s = "-0" + s[1:]
    return s


def m_value(value) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return m_number(value)
    return m_string(str(value))


def col_specs(value) -> tuple[str, str]:
    """Return (TMDL dataType, M type) for a snapshot value."""
    if isinstance(value, bool):
        return ("boolean", "Logical.Type")
    if isinstance(value, int):
        return ("int64", "Int64.Type")
    if isinstance(value, float):
        return ("double", "Number.Type")
    if isinstance(value, str):
        return ("string", "Text.Type")
    raise SystemExit(f"unsupported snapshot value type: {type(value).__name__}")


def validate_snapshot(rows_by_table: dict[str, list[dict]]) -> None:
    if not rows_by_table:
        raise SystemExit("snapshot has no tables")
    for table, rows in rows_by_table.items():
        if not rows:
            raise SystemExit(f"table {table} has no rows")
        cols = list(rows[0].keys())
        for i, row in enumerate(rows):
            if list(row.keys()) != cols:
                raise SystemExit(f"inconsistent columns in {table} row {i}")
            for col in cols:
                if col not in COLUMN_LABELS:
                    raise SystemExit(f"missing Chinese label for {table}.{col}")
                t1 = type(row[col])
                t0 = type(rows[0][col])
                if t1 is not t0:
                    raise SystemExit(f"mixed types in {table}.{col}: {t0} vs {t1}")
                if isinstance(row[col], float) and (
                    row[col] != row[col] or row[col] in (float("inf"), float("-inf"))
                ):
                    raise SystemExit(f"non-finite value in {table}.{col}")
        labels = [COLUMN_LABELS[c] for c in cols]
        if len(set(labels)) != len(labels):
            dup = [x for x, n in Counter(labels).items() if n > 1]
            raise SystemExit(f"duplicate Chinese column labels in {table}: {dup}")
        for lab in labels:
            if "'" in lab or "]" in lab or "\n" in lab:
                raise SystemExit(f"unsupported column label {lab!r} in {table}")
        missing = set(MEASURES) - set(rows_by_table)
        if missing:
            raise SystemExit(f"measures reference missing tables: {missing}")
    names = []
    for table, specs in MEASURES.items():
        for name, expr, _fmt in specs:
            names.append(name)
            if any(ch in name for ch in ("'", "]", "\n")):
                raise SystemExit(f"unsupported measure name {name!r}")
            if not expr.strip():
                raise SystemExit(f"empty expression for measure {name}")
    dup = [x for x, n in Counter(names).items() if n > 1]
    if dup:
        raise SystemExit(f"duplicate measure names: {dup}")


PERCENT_COLUMNS = {
    ("QualityStats", "MissingPdfPct"),
    ("QualityStats", "DuplicateContentPct"),
    ("QualityStats", "MatchRate"),
    ("QualityStats", "PostgresCoverage"),
    ("QualityStats", "VectorCoverage"),
    ("QualityCourt", "Share"),
    ("QualityLaw", "Share"),
    ("QualityTitle", "Share"),
    ("QualityYear", "Share"),
    ("VersionType", "Share"),
    ("FeedbackSummary", "UnsatisfiedRate"),
    ("FeedbackReason", "Share"),
    ("QuestionBankStat", "Share"),
    ("BenchmarkSummary", "LatestLawRecall"),
    ("BenchmarkSummary", "LatestArticleRecall"),
    ("BenchmarkSummary", "LatestCitationValidRate"),
    ("BenchmarkRun", "LawRecall"),
    ("BenchmarkRun", "ArticleRecall"),
    ("BenchmarkRun", "CitationValidRate"),
    ("PerformanceSummary", "SuccessRate"),
    ("PerformanceEndpoint", "Share"),
    ("SystemSummary", "CpuPercent"),
    ("SystemSummary", "MemPercent"),
    ("SystemSummary", "SwapPercent"),
    ("SystemSummary", "DiskPercent"),
    ("DockerContainer", "CpuPercent"),
    ("DockerContainer", "MemoryPercent"),
    ("DatabaseTable", "SharePercent"),
    ("GraphSummary", "CitationRate"),
}


def column_format(table: str, col: str, tmdl_type: str) -> str | None:
    if (table, col) in PERCENT_COLUMNS:
        if tmdl_type not in ("double", "int64"):
            raise SystemExit(f"percent column {table}.{col} is not numeric")
        return "0.00%"
    if tmdl_type == "int64":
        return "#,##0"
    if tmdl_type == "double":
        return "0.00"
    return None


def write_tmdl_tables(rows_by_table: dict[str, list[dict]]) -> None:
    tables_dir = PBIP / "judgment.SemanticModel" / "definition" / "tables"
    if tables_dir.exists():
        shutil.rmtree(tables_dir)
    tables_dir.mkdir(parents=True)

    table_order = list(rows_by_table.keys())
    for table, rows in rows_by_table.items():
        cols = list(rows[0].keys())
        lines = [
            f"table {table}",
            f"\tlineageTag: {lineage('table:' + table)}",
            f"\tsourceLineageTag: {lineage('table:' + table)}",
            "",
        ]
        for col in cols:
            label = COLUMN_LABELS[col]
            tmdl_type, _m_type = col_specs(rows[0][col])
            lines.append(f"\t/// {label}（{col}）")
            lines.append(f"\tcolumn '{label}'")
            lines.append(f"\t\tdataType: {tmdl_type}")
            lines.append(f"\t\tlineageTag: {lineage(f'{table}.{label}')}")
            lines.append("\t\tsummarizeBy: none")
            fmt = column_format(table, col, tmdl_type)
            if fmt:
                lines.append(f"\t\tformatString: {fmt}")
            lines.append(f"\t\tsourceColumn: {col}")
            lines.append("")
            lines.append("\t\tannotation SummarizationSetBy = Automatic")
            lines.append("")
        for measure_name, expr, fmt in MEASURES.get(table, []):
            lines.append(f"\t/// 量值：{measure_name}")
            lines.append(f"\tmeasure '{measure_name}' = {expr}")
            if fmt:
                lines.append(f"\t\tformatString: {fmt}")
            lines.append(
                f"\t\tlineageTag: {lineage(f'{table}.measure.{measure_name}')}"
            )
            lines.append("")
        typed = ", ".join(
            f"{col} = {col_specs(rows[0][col])[1]}" for col in cols
        )
        lines.append(f"\tpartition {table} = m")
        lines.append("\t\tmode: import")
        lines.append("\t\tsource =")
        lines.append("\t\t\t\tlet")
        lines.append("\t\t\t\t    Source = Table.FromRecords({")
        for i, row in enumerate(rows):
            pairs = ", ".join(f"{col} = {m_value(row[col])}" for col in cols)
            comma = "," if i < len(rows) - 1 else ""
            lines.append(f"\t\t\t\t        [{pairs}]{comma}")
        lines.append(f"\t\t\t\t    }}, type table [{typed}])")
        lines.append("\t\t\t\tin")
        lines.append("\t\t\t\t    Source")
        lines.append("")
        lines.append("\tannotation PBI_ResultType = Table")
        lines.append("")
        (tables_dir / f"{table}.tmdl").write_text(
            "\n".join(lines) + "\n", encoding="utf-8"
        )

    q_order = json.dumps(table_order, ensure_ascii=False, separators=(",", ":"))
    model = [
        "model Model",
        "\tculture: zh-TW",
        "\tdefaultPowerBIDataSourceVersion: powerBI_V3",
        "\tsourceQueryCulture: zh-TW",
        "\tvalueFilterBehavior: independent",
        "\tdataAccessOptions",
        "\t\tlegacyRedirects",
        "\t\treturnErrorValuesAsNull",
        "",
        "annotation __PBI_TimeIntelligenceEnabled = 0",
        "",
        "annotation PBI_ProTooling = [\"DevMode\"]",
        "",
        f"annotation PBI_QueryOrder = {q_order}",
        "",
        *[f"ref table {t}" for t in table_order],
        "",
        "ref cultureInfo zh-TW",
        "",
    ]
    model_dir = PBIP / "judgment.SemanticModel" / "definition"
    (model_dir / "model.tmdl").write_text("\n".join(model), encoding="utf-8")

    rels = model_dir / "relationships.tmdl"
    if rels.exists():
        rels.unlink()


def write_diagram(rows_by_table: dict[str, list[dict]]) -> None:
    table_order = list(rows_by_table.keys())
    cols = 10
    nodes = []
    for i, table in enumerate(table_order):
        col, row = i % cols, i // cols
        nodes.append(
            {
                "location": {"x": col * 370, "y": row * 450},
                "nodeIndex": table,
                "nodeLineageTag": lineage("table:" + table),
                "size": {"height": 400, "width": 320},
                "zIndex": i,
            }
        )
    diagram = {
        "version": "1.1.0",
        "diagrams": [
            {
                "ordinal": 0,
                "scrollPosition": {"x": 0, "y": 0},
                "nodes": nodes,
                "name": "所有資料表",
                "zoomValue": 100,
                "pinKeyFieldsToTop": False,
                "showExtraHeaderInfo": False,
                "hideKeyFieldsWhenCollapsed": False,
                "tablesLocked": False,
            }
        ],
        "selectedDiagram": "所有資料表",
        "defaultDiagram": "所有資料表",
    }
    (PBIP / "judgment.SemanticModel" / "diagramLayout.json").write_text(
        json.dumps(diagram, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


# ---------------------------------------------------------------------------
# PBIR helpers
# ---------------------------------------------------------------------------

def lit_bool(value: bool):
    return {"expr": {"Literal": {"Value": "true" if value else "false"}}}


def lit_str(value: str):
    return {"expr": {"Literal": {"Value": "'" + value.replace("'", "''") + "'"}}}


def lit_num(value):
    if isinstance(value, str):
        return {"expr": {"Literal": {"Value": value}}}
    return {"expr": {"Literal": {"Value": f"{value}D"}}}


def lit_int(value: int):
    return {"expr": {"Literal": {"Value": f"{value}L"}}}


def solid(color: str):
    return {"solid": {"color": lit_str(color)}}


FONT_NORMAL_LIT = "'''Segoe UI'', wf_segoe-ui_normal, helvetica, arial, sans-serif'"
FONT_SEMI_LIT = "'''Segoe UI Semibold'', wf_segoe-ui_semibold, helvetica, arial, sans-serif'"
FONT_BOLD_LIT = "'''Segoe UI Bold'', wf_segoe-ui_bold, helvetica, arial, sans-serif'"

BG = "#F4F6FA"
SURFACE = "#FFFFFF"
INK = "#0F172A"
MUTED = "#64748B"
SUBTLE = "#94A3B8"
LINE = "#E2E8F0"
BLUE = "#0070F3"
VIOLET = "#635BFF"
TEAL = "#0D9488"
CORAL = "#D97757"
AMBER = "#B45309"
RED = "#DC2626"
GREEN = "#15803D"

W, H = 1920, 1080
M = 48
CW = W - 2 * M
GAP = 12
CONTENT_TOP = 206
CONTENT_BOTTOM = 1032


def measure_field(entity, prop):
    return {
        "Measure": {
            "Expression": {"SourceRef": {"Entity": entity}},
            "Property": prop,
        }
    }


def column_field(entity, prop):
    return {
        "Column": {
            "Expression": {"SourceRef": {"Entity": entity}},
            "Property": prop,
        }
    }


def measure_proj(entity, prop, display=None):
    proj = {
        "field": measure_field(entity, prop),
        "queryRef": f"{entity}.{prop}",
        "nativeQueryRef": prop,
    }
    if display:
        proj["displayName"] = display
    else:
        proj["displayName"] = prop
    return proj


def column_proj(entity, prop, active=None, display=None):
    proj = {
        "field": column_field(entity, prop),
        "queryRef": f"{entity}.{prop}",
        "nativeQueryRef": prop,
    }
    if display:
        proj["displayName"] = display
    else:
        proj["displayName"] = prop
    if active is not None:
        proj["active"] = bool(active)
    return proj


def base_vco():
    return {
        "background": [{"properties": {"show": lit_bool(False)}}],
        "visualHeader": [{"properties": {"show": lit_bool(False)}}],
        "title": [{"properties": {"show": lit_bool(False)}}],
    }


class PageBuilder:
    def __init__(self, page_id: str, display_name: str, filter_config=None):
        self.page_id = page_id
        self.display_name = display_name
        self.filter_config = filter_config
        self.visuals = []
        self.z = 100
        self.tab = 100

    @property
    def page_dir(self) -> Path:
        return PBIP / "judgment.Report" / "definition" / "pages" / self.page_id

    def _name(self, key: str) -> str:
        return hashlib.md5(f"{self.page_id}:{key}".encode()).hexdigest()[:20]

    def add_visual(self, key: str, x, y, w, h, visual: dict, z=None):
        name = self._name(key)
        if any(v["name"] == name for v in self.visuals):
            raise SystemExit(f"duplicate visual key {key} on page {self.display_name}")
        self.z += 10
        self.tab += 1
        pos = {
            "x": x,
            "y": y,
            "z": z if z is not None else self.z,
            "height": h,
            "width": w,
            "tabOrder": self.tab,
        }
        self.visuals.append({"name": name, "position": pos, "visual": visual})
        return name

    def panel(self, key, x, y, w, h, fill=SURFACE, outline=LINE, radius=False):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "shape",
                "objects": {
                    "shape": [{"properties": {"tileShape": lit_str("rectangle")}}],
                    "rotation": [{"properties": {"shapeAngle": lit_int(0)}}],
                    "fill": [
                        {
                            "properties": {"fillColor": solid(fill)},
                            "selector": {"id": "default"},
                        }
                    ],
                    "outline": [
                        {
                            "properties": {
                                "show": lit_bool(outline is not None),
                                "weight": lit_num("1D"),
                                "lineColor": solid(outline or fill),
                            },
                            "selector": {"id": "default"},
                        }
                    ],
                },
                "visualContainerObjects": {
                    "visualHeader": [{"properties": {"show": lit_bool(False)}}],
                    "title": [{"properties": {"show": lit_bool(False)}}],
                },
                "drillFilterOtherVisuals": True,
            },
            z=10,
        )

    def accent_bar(self, key, x, y, w, h, color):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "shape",
                "objects": {
                    "shape": [{"properties": {"tileShape": lit_str("rectangle")}}],
                    "rotation": [{"properties": {"shapeAngle": lit_int(0)}}],
                    "fill": [
                        {
                            "properties": {"fillColor": solid(color)},
                            "selector": {"id": "default"},
                        }
                    ],
                    "outline": [
                        {
                            "properties": {"show": lit_bool(False)},
                            "selector": {"id": "default"},
                        }
                    ],
                },
                "visualContainerObjects": {
                    "visualHeader": [{"properties": {"show": lit_bool(False)}}],
                    "title": [{"properties": {"show": lit_bool(False)}}],
                },
                "drillFilterOtherVisuals": True,
            },
            z=20,
        )

    def textbox(self, key, x, y, w, h, paragraphs, z=None):
        paras = []
        for para in paragraphs:
            p = {"textRuns": []}
            for run in para["runs"]:
                style = {
                    "fontFamily": run.get("family", "Segoe UI"),
                    "fontSize": f"{run.get('size', 11)}pt",
                    "color": run.get("color", INK),
                    "fontWeight": "bold" if run.get("bold") else "normal",
                    "fontStyle": "italic" if run.get("italic") else "normal",
                }
                p["textRuns"].append({"value": run["text"], "textStyle": style})
            if "align" in para:
                p["horizontalTextAlignment"] = para["align"]
            paras.append(p)
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "textbox",
                "objects": {"general": [{"properties": {"paragraphs": paras}}]},
                "visualContainerObjects": base_vco(),
            },
            z=z,
        )

    def card(self, key, x, y, w, h, entity, measure, color, font_size=24):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "card",
                "query": {
                    "queryState": {
                        "Values": {"projections": [measure_proj(entity, measure)]}
                    }
                },
                "objects": {
                    "labels": [
                        {
                            "properties": {
                                "color": solid(color),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_SEMI_LIT}}
                                },
                                "fontSize": lit_num(f"{font_size}D"),
                            }
                        }
                    ],
                    "categoryLabels": [
                        {"properties": {"show": lit_bool(False)}}
                    ],
                    "wordWrap": [{"properties": {"show": lit_bool(False)}}],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def kpi(self, key, x, y, w, h, label, sub, entity, measure, accent, font_size=24):
        self.panel(f"kpi-panel-{key}", x, y, w, h, SURFACE, LINE)
        self.accent_bar(f"kpi-bar-{key}", x, y + 12, 5, h - 24, accent)
        self.textbox(
            f"kpi-label-{key}",
            x + 20,
            y + 9,
            w - 30,
            22,
            [
                {
                    "runs": [
                        {"text": label, "size": 10, "bold": True, "color": "#475569"}
                    ]
                }
            ],
        )
        self.card(
            f"kpi-value-{key}",
            x + 12,
            y + 32,
            w - 24,
            44,
            entity,
            measure,
            accent,
            font_size=font_size,
        )
        self.textbox(
            f"kpi-sub-{key}",
            x + 20,
            y + 75,
            w - 30,
            18,
            [{"runs": [{"text": sub, "size": 8.5, "color": MUTED}]}],
        )

    def bar_chart(
        self,
        key,
        x,
        y,
        w,
        h,
        category_entity,
        category_prop,
        measure_entity,
        measure_measure,
        color,
        desc=True,
        category_font_size=9,
        label_size=8,
    ):
        sort_def = {
            "sort": [
                {
                    "field": measure_field(measure_entity, measure_measure),
                    "direction": "Descending" if desc else "Ascending",
                }
            ],
            "isDefaultSort": True,
        }
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "barChart",
                "query": {
                    "queryState": {
                        "Category": {
                            "projections": [
                                column_proj(category_entity, category_prop, active=True)
                            ]
                        },
                        "Y": {
                            "projections": [
                                measure_proj(measure_entity, measure_measure)
                            ]
                        },
                    },
                    "sortDefinition": sort_def,
                },
                "objects": {
                    "dataPoint": [
                        {
                            "properties": {"fill": solid(color)},
                            "selector": {
                                "data": [
                                    {"dataViewWildcard": {"matchingOption": 1}}
                                ]
                            },
                        }
                    ],
                    "labels": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "labelOrientation": lit_num("0D"),
                                "enableBackground": lit_bool(False),
                                "labelOverflow": lit_bool(False),
                                "fontSize": lit_num(f"{label_size}D"),
                            }
                        }
                    ],
                    "categoryAxis": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "showAxisTitle": lit_bool(False),
                                "labelColor": solid("#334155"),
                                "fontSize": lit_num(f"{category_font_size}D"),
                            }
                        }
                    ],
                    "valueAxis": [
                        {
                            "properties": {
                                "show": lit_bool(False),
                                "showAxisTitle": lit_bool(False),
                            }
                        }
                    ],
                    "legend": [
                        {
                            "properties": {
                                "show": lit_bool(False),
                                "showTitle": lit_bool(False),
                            }
                        }
                    ],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def donut_chart(
        self,
        key,
        x,
        y,
        w,
        h,
        category_entity,
        category_prop,
        measure_entity,
        measure_measure,
        legend_font_size=9,
    ):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "donutChart",
                "query": {
                    "queryState": {
                        "Category": {
                            "projections": [
                                column_proj(category_entity, category_prop, active=True)
                            ]
                        },
                        "Y": {
                            "projections": [
                                measure_proj(measure_entity, measure_measure)
                            ]
                        },
                    },
                    "sortDefinition": {
                        "sort": [
                            {
                                "field": measure_field(
                                    measure_entity, measure_measure
                                ),
                                "direction": "Descending",
                            }
                        ],
                        "isDefaultSort": True,
                    },
                },
                "objects": {
                    "labels": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "labelStyle": lit_str("Data value, percent of total"),
                            }
                        }
                    ],
                    "legend": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "position": lit_str("Right"),
                                "showTitle": lit_bool(False),
                                "labelColor": solid("#475569"),
                                "fontSize": lit_num(f"{legend_font_size}D"),
                            }
                        }
                    ],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def table(
        self,
        key,
        x,
        y,
        w,
        h,
        columns,
        widths,
        sort=None,
        font_size=8.5,
        header_size=8.5,
        wrap=False,
        header_bg="#F1F5F9",
    ):
        if len(columns) != len(widths):
            raise SystemExit(f"table {key}: columns/widths length mismatch")
        if sum(widths) != w:
            raise SystemExit(
                f"table {key}: widths sum {sum(widths)} != visual width {w}"
            )
        projections = []
        widths_json = []
        shown = set()
        for spec, width in zip(columns, widths):
            if len(spec) == 4:
                kind, entity, prop, display = spec
            else:
                kind, entity, prop = spec
                display = None
            if kind == "measure":
                projections.append(measure_proj(entity, prop, display))
            else:
                projections.append(column_proj(entity, prop, display=display))
            shown.add((kind, entity, prop))
            widths_json.append(
                {
                    "properties": {"value": lit_num(f"{width}D")},
                    "selector": {"metadata": f"{entity}.{prop}"},
                }
            )
        query = {"queryState": {"Values": {"projections": projections}}}
        if sort:
            sort_kind, sort_entity, sort_prop, direction = sort
            if (sort_kind, sort_entity, sort_prop) not in shown:
                hidden = (
                    measure_proj(sort_entity, sort_prop)
                    if sort_kind == "measure"
                    else column_proj(sort_entity, sort_prop)
                )
                hidden["hidden"] = True
                projections.append(hidden)
            field = (
                measure_field(sort_entity, sort_prop)
                if sort_kind == "measure"
                else column_field(sort_entity, sort_prop)
            )
            query["sortDefinition"] = {
                "sort": [{"field": field, "direction": direction}],
                "isDefaultSort": True,
            }
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "tableEx",
                "query": query,
                "objects": {
                    "values": [
                        {
                            "properties": {
                                "fontSize": lit_num(f"{font_size}D"),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_NORMAL_LIT}}
                                },
                                "fontColorPrimary": solid("#1E293B"),
                                "backColorPrimary": solid("#FFFFFF"),
                                "fontColorSecondary": solid("#1E293B"),
                                "backColorSecondary": solid("#F8FAFC"),
                                "wordWrap": lit_bool(wrap),
                            }
                        }
                    ],
                    "columnHeaders": [
                        {
                            "properties": {
                                "fontSize": lit_num(f"{header_size}D"),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_BOLD_LIT}}
                                },
                                "fontColor": solid("#334155"),
                                "backColor": solid(header_bg),
                                "autoSizeColumnWidth": lit_bool(False),
                                "outlineStyle": lit_int(4),
                            }
                        }
                    ],
                    "grid": [
                        {
                            "properties": {
                                "gridHorizontal": lit_bool(True),
                                "gridVertical": lit_bool(False),
                                "gridHorizontalColor": solid("#E2E8F0"),
                                "outlineColor": solid("#E2E8F0"),
                                "outlineWeight": lit_num("1D"),
                                "rowPadding": lit_num("2D"),
                                "textSize": lit_num(f"{font_size}D"),
                            }
                        }
                    ],
                    "columnWidth": widths_json,
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def write(self):
        self.page_dir.mkdir(parents=True, exist_ok=True)
        visuals_dir = self.page_dir / "visuals"
        if visuals_dir.exists():
            shutil.rmtree(visuals_dir)
        visuals_dir.mkdir(parents=True)
        for item in self.visuals:
            vdir = visuals_dir / item["name"]
            vdir.mkdir(parents=True, exist_ok=True)
            doc = {
                "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.2.0/schema.json",
                "name": item["name"],
                "position": item["position"],
                "visual": item["visual"],
            }
            (vdir / "visual.json").write_text(
                json.dumps(doc, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
        page_doc = {
            "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.2.0/schema.json",
            "name": self.page_id,
            "displayName": self.display_name,
            "displayOption": "FitToPage",
            "height": H,
            "width": W,
            "objects": {
                "background": [
                    {
                        "properties": {
                            "color": solid(BG),
                            "transparency": lit_num("0D"),
                        }
                    }
                ]
            },
        }
        if self.filter_config:
            page_doc["filterConfig"] = self.filter_config
        (self.page_dir / "page.json").write_text(
            json.dumps(page_doc, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )


def page_id(key: str) -> str:
    return hashlib.md5(f"judgment-page:{key}".encode()).hexdigest()

# ---------------------------------------------------------------------------
# Page building helpers (pages 01-04)
# ---------------------------------------------------------------------------

L = COLUMN_LABELS
ROWS: dict[str, list[dict]] = {}
SNAP: dict = {}

FRESH_COLORS = {"正常": GREEN, "注意": AMBER, "待更新": CORAL, "過期": RED}
FRESH_FILLS = {"正常": "#ECFDF5", "注意": "#FFFBEB", "待更新": "#FFF7ED", "過期": "#FEF2F2"}
PAGE_TOTAL = 13


def c(table: str, src: str):
    return ("col", table, L[src])


def ch(table: str, src: str, header: str):
    return ("col", table, L[src], header)


def ms(table: str, name: str):
    return ("measure", table, name)


def mh(table: str, name: str, header: str):
    return ("measure", table, name, header)


def one(table: str) -> dict:
    return ROWS[table][0]


def fint(value) -> str:
    return f"{value:,.0f}"


def total_rows() -> int:
    return sum(len(v) for v in ROWS.values())


def total_measures() -> int:
    return sum(len(v) for v in MEASURES.values())


def fnum(value, digits=1) -> str:
    return f"{value:,.{digits}f}"


def fpct(value, digits=1) -> str:
    return f"{value * 100:.{digits}f}%"


def summary_box(pb: PageBuilder, key: str, rect, lines, size=9, line_color=INK):
    x, y, w, h = rect
    paras = []
    for line in lines:
        if isinstance(line, tuple):
            text, opts = line
        else:
            text, opts = line, {}
        paras.append(
            {
                "runs": [
                    {
                        "text": text,
                        "size": opts.get("size", size),
                        "bold": opts.get("bold", False),
                        "color": opts.get("color", line_color),
                    }
                ]
            }
        )
    pb.textbox(key, x, y, w, h, paras)


def header(pb: PageBuilder, accent, eyebrow, title, subtitle, page_no):
    pb.accent_bar("header-bar", M, 42, 6, 82, accent)
    pb.textbox(
        "header-eyebrow",
        M + 24,
        34,
        1300,
        22,
        [{"runs": [{"text": eyebrow, "size": 10, "bold": True, "color": accent}]}],
    )
    pb.textbox(
        "header-title",
        M + 24,
        54,
        1300,
        46,
        [{"runs": [{"text": title, "size": 27, "bold": True, "color": INK}]}],
    )
    pb.textbox(
        "header-subtitle",
        M + 24,
        102,
        1360,
        26,
        [{"runs": [{"text": subtitle, "size": 10.5, "color": MUTED}]}],
    )
    pb.textbox(
        "header-right",
        1420,
        40,
        452,
        94,
        [
            {
                "runs": [
                    {
                        "text": f"{SNAP['snapshot_local']} 快照",
                        "size": 12,
                        "bold": True,
                        "color": INK,
                    }
                ],
                "align": "right",
            },
            {
                "runs": [
                    {
                        "text": f"內嵌快照（非即時連線）· 第 {page_no} / {PAGE_TOTAL} 頁",
                        "size": 9,
                        "color": MUTED,
                    }
                ],
                "align": "right",
            },
        ],
    )
    pb.panel("header-divider", M, 146, CW, 2, LINE, None)


def freshness_strip(pb: PageBuilder, active_code=None):
    snap_rows = sorted(ROWS["Snapshot"], key=lambda r: r["SortOrder"])
    n = len(snap_rows)
    for i, r in enumerate(snap_rows):
        code = r["DomainCode"]
        x0 = M + round(i * CW / n)
        x1 = M + round((i + 1) * CW / n) - (8 if i < n - 1 else 0)
        w = x1 - x0
        fresh = r["Freshness"]
        color = FRESH_COLORS.get(fresh, MUTED)
        fill = FRESH_FILLS.get(fresh, "#F8FAFC")
        active = code == active_code
        pb.panel(
            f"fresh-panel-{code}",
            x0,
            158,
            w,
            36,
            SURFACE if active else fill,
            FRESH_COLORS.get(fresh, LINE) if active else None,
        )
        pb.textbox(
            f"fresh-text-{code}",
            x0 + 6,
            158,
            w - 12,
            36,
            [
                {
                    "runs": [
                        {
                            "text": f"{code} {r['Domain']}",
                            "size": 7.5,
                            "bold": True,
                            "color": INK,
                        }
                    ]
                },
                {
                    "runs": [
                        {
                            "text": f"{fresh} · {r['AgeHours']:.2f}h",
                            "size": 8,
                            "bold": True,
                            "color": color,
                        }
                    ]
                },
            ],
        )


def titled_panel(pb: PageBuilder, key, x, y, w, h, title, accent, meta=None):
    pb.panel(f"{key}-panel", x, y, w, h, SURFACE, LINE)
    pb.accent_bar(f"{key}-bar", x, y + 14, 4, 18, accent)
    title_w = w - 32 - (190 if meta else 0)
    pb.textbox(
        f"{key}-title",
        x + 16,
        y + 8,
        title_w,
        28,
        [{"runs": [{"text": title, "size": 12.5, "bold": True, "color": INK}]}],
    )
    if meta:
        pb.textbox(
            f"{key}-meta",
            x + w - 214,
            y + 11,
            198,
            22,
            [
                {
                    "runs": [{"text": meta, "size": 8.5, "color": MUTED}],
                    "align": "right",
                }
            ],
        )
    return (x + 16, y + 38, w - 32, h - 48)


def kpi_row(pb: PageBuilder, specs):
    for i, (key, label, sub, entity, measure, accent) in enumerate(specs):
        x = M + i * 306
        pb.kpi(key, x, 206, 294, 96, label, sub, entity, measure, accent, font_size=24)


def page_overview():
    pb = PageBuilder(page_id("overview"), "01 營運總覽")
    accent = BLUE
    header(
        pb,
        accent,
        "JUDGMENT 營運監理儀表板",
        "01 營運總覽",
        "以 Judgment 平台實際監控資料域彙整：服務健康、警示、資料資產、品質、回饋與版本治理。",
        1,
    )
    freshness_strip(pb, None)

    svc = ROWS["ServiceHealth"]
    alerts = ROWS["Alert"]
    svc_ok = sum(1 for r in svc if r["Status"] == "正常")
    svc_deg = [r["ServiceName"] for r in svc if r["Status"] == "降級"]
    sev = Counter(r["Severity"] for r in alerts)
    pending = sum(1 for r in alerts if r["Status"] == "待處理")
    q_snap = next(r for r in ROWS["Snapshot"] if r["DomainCode"] == "D04")
    quality_sub = f"嚴重 {one('QualityStats')['DangerCount']} · 品質快照{q_snap['Freshness']}（{q_snap['CapturedAt']}）"
    kpi_row(
        pb,
        [
            ("svc", "服務正常數", f"共 {len(svc)} 項服務 · {len(svc_deg)} 項降級", "ServiceHealth", "服務正常數", TEAL),
            ("alert", "待處理警示", f"嚴重 {sev.get('嚴重', 0)} · 警告 {sev.get('警告', 0)} · 待處理 {pending}", "Alert", "警示總數", CORAL),
            ("judge-idx", "判決索引點數", f"版本 v{one('AssetSummary')['JudgmentIndexVersion']} · 覆蓋率 100%", "AssetSummary", "判決索引總點數", BLUE),
            ("legal-gap", "法規索引落差", f"現行 {fint(one('AssetSummary')['LegalCurrentArticles'])} · 索引 {fint(one('AssetSummary')['LegalIndexPoints'])}", "AssetSummary", "法規索引落差數", RED),
            ("quality", "品質警告數", quality_sub, "QualityStats", "品質警告數", AMBER),
            ("review", "待審查候選數", f"最高風險 {one('FeedbackSummary')['MaxRiskScore']} · 未審 {one('FeedbackSummary')['UnreviewedReviews']} 次", "FeedbackSummary", "待審查候選數", VIOLET),
        ],
    )

    # Row A
    ay, ah = 314, 360
    r = titled_panel(pb, "ov-alerts", M, ay, 1112, ah, "最新警示（依嚴重度）", CORAL, f"{len(alerts)} 筆 · 嚴重 {sev.get('嚴重', 0)}")
    pb.table(
        "ov-alert-table",
        *r,
        [
            ch("Alert", "Severity", "嚴重度"),
            c("Alert", "Domain"),
            c("Alert", "Title"),
            c("Alert", "MetricText"),
            c("Alert", "Status"),
            ch("Alert", "Action", "建議處置"),
        ],
        [64, 118, 236, 92, 64, 506],
        sort=("col", "Alert", L["SeverityRank"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "ov-sev", 1172, ay, 340, ah, "警示嚴重度", CORAL)
    pb.donut_chart(
        "ov-sev-donut",
        r[0] + 4,
        r[1] + 4,
        r[2] - 8,
        r[3] - 8,
        "Alert",
        L["Severity"],
        "Alert",
        "警示總數",
        legend_font_size=8.5,
    )
    r = titled_panel(pb, "ov-fresh", 1524, ay, 348, ah, "資料域新鮮度", TEAL)
    pb.donut_chart(
        "ov-fresh-donut",
        r[0] + 4,
        r[1] + 4,
        r[2] - 8,
        r[3] - 8,
        "Snapshot",
        L["Freshness"],
        "Snapshot",
        "資料域數",
        legend_font_size=8.5,
    )

    # Row B
    by, bh = 686, 346
    r = titled_panel(pb, "ov-snapshot", M, by, 800, bh, "資料域快照狀態", TEAL, "12 資料域")
    pb.table(
        "ov-snapshot-table",
        *r,
        [
            ch("Snapshot", "DomainCode", "代碼"),
            c("Snapshot", "Domain"),
            ch("Snapshot", "Freshness", "新鮮度"),
            ch("Snapshot", "AgeHours", "年齡(h)"),
            c("Snapshot", "Source"),
            c("Snapshot", "Detail"),
        ],
        [52, 138, 64, 64, 162, 288],
        sort=("col", "Snapshot", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "ov-service", 860, by, 560, bh, "服務健康狀態", TEAL, "9 正常 / 1 降級")
    pb.table(
        "ov-service-table",
        *r,
        [
            ch("ServiceHealth", "ServiceName", "服務名稱"),
            c("ServiceHealth", "KindLabel"),
            ch("ServiceHealth", "Status", "狀態"),
            ch("ServiceHealth", "LatencyMs", "延遲(ms)"),
            c("ServiceHealth", "Detail"),
        ],
        [164, 76, 58, 76, 154],
        sort=("col", "ServiceHealth", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "ov-summary", 1432, by, 440, bh, "營運摘要", BLUE)
    stale = [s for s in ROWS["Snapshot"] if s["Freshness"] != "正常"]
    stale_txt = "；".join(
        f"{s['DomainCode']} {s['Domain']}（{s['Freshness']} {s['AgeHours']:.1f}h）"
        for s in stale
    )
    fb = one("FeedbackSummary")
    qs = one("QualityStats")
    summary_box(
        pb,
        "ov-summary-text",
        r,
        [
            (f"服務：{svc_ok}/{len(svc)} 正常；降級：{'、'.join(svc_deg) or '無'}", {"bold": True}),
            f"警示：{len(alerts)} 筆（嚴重 {sev.get('嚴重', 0)}、警告 {sev.get('警告', 0)}、提醒 {sev.get('提醒', 0)}、資訊 {sev.get('資訊', 0)}），待處理 {pending} 筆。",
            f"索引：判決 {fint(one('AssetSummary')['JudgmentIndexPoints'])} 點（v{one('AssetSummary')['JudgmentIndexVersion']}）；法規落差 {one('AssetSummary')['LegalGap']} 筆。",
            f"品質：掃描 {fint(qs['Rows'])} 列、警告 {qs['WarningCount']} 項、缺 PDF {fpct(qs['MissingPdfPct'])}；快照時間 {qs['GeneratedAt']}。",
            f"回饋：{fb['Total']} 筆、不滿意 {fpct(fb['UnsatisfiedRate'])}、近 7 日 {fb['Last7Feedback']} 筆；候選 {fb['ReviewCandidates']} 筆（最高 {fb['MaxRiskScore']} 分）。",
            (f"時效異常：{stale_txt or '無'}", {"color": AMBER}),
            (
                "建議：先處理法規索引落差與命令更新、追蹤 x570 模型主機降級，並持續監控資料品質缺 PDF 比例。"
                if stale_txt == "無"
                else "建議：先處理法規索引落差與命令更新，並重抓陳舊資料域快照、追蹤 x570 模型主機降級。",
                {"color": BLUE},
            ),
        ],
        size=8.5,
    )
    return pb


def page_service():
    pb = PageBuilder(page_id("service"), "02 服務健康與警示")
    accent = TEAL
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D01",
        "02 服務健康與警示",
        "即時掌握 10 項平台服務、跨域警示與處理狀態流程，優先收斂嚴重與待處理項目。",
        2,
    )
    freshness_strip(pb, "D01")
    kpi_row(
        pb,
        [
            ("svc-total", "服務總數", "前端／後端／資料庫／向量／模型", "ServiceHealth", "服務總數", TEAL),
            ("svc-ok", "服務正常數", "核心 API 與資料層正常", "ServiceHealth", "服務正常數", GREEN),
            ("svc-deg", "服務降級數", "x570 模型主機需追蹤", "ServiceHealth", "服務降級數", AMBER),
            ("alert-total", "警示總數", "跨 12 資料域衍生警示", "Alert", "警示總數", CORAL),
            ("alert-sev", "嚴重警示數", "索引落差／命令更新／模型降級", "Alert", "嚴重警示數", RED),
            ("alert-pend", "待處理警示數", "尚未結案或觀察中", "Alert", "待處理警示數", AMBER),
        ],
    )

    r = titled_panel(pb, "svc-table-p", M, 314, 900, 330, "服務健康清單", TEAL, "10 項服務")
    pb.table(
        "svc-table",
        *r,
        [
            ch("ServiceHealth", "ServiceId", "代碼"),
            ch("ServiceHealth", "ServiceName", "服務名稱"),
            c("ServiceHealth", "KindLabel"),
            ch("ServiceHealth", "Status", "狀態"),
            ch("ServiceHealth", "LatencyMs", "延遲(ms)"),
            ch("ServiceHealth", "ActiveRole", "使用角色"),
            ch("ServiceHealth", "ActiveModel", "使用模型"),
            c("ServiceHealth", "Detail"),
        ],
        [86, 150, 64, 58, 64, 92, 112, 242],
        sort=("col", "ServiceHealth", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    svc_sev = Counter(r["Severity"] for r in ROWS["Alert"])
    r = titled_panel(pb, "svc-sev-p", 960, 314, 912, 330, "警示嚴重度分布", CORAL, f"嚴重 {svc_sev.get('嚴重', 0)} / 警告 {svc_sev.get('警告', 0)}")
    pb.donut_chart(
        "svc-sev-donut",
        r[0] + 8,
        r[1] + 4,
        r[2] - 16,
        r[3] - 8,
        "Alert",
        L["Severity"],
        "Alert",
        "警示總數",
        legend_font_size=9.5,
    )

    r = titled_panel(pb, "svc-alert-p", M, 656, 1120, 376, "警示清單（依嚴重度）", CORAL, f"{len(ROWS['Alert'])} 筆")
    pb.table(
        "svc-alert-table",
        *r,
        [
            ch("Alert", "Severity", "嚴重度"),
            c("Alert", "Domain"),
            c("Alert", "Title"),
            c("Alert", "MetricText"),
            c("Alert", "Status"),
            ch("Alert", "Action", "建議處置"),
        ],
        [64, 116, 232, 92, 62, 522],
        sort=("col", "Alert", L["SeverityRank"], "Ascending"),
        font_size=8,
        header_size=8,
        wrap=True,
    )
    r = titled_panel(pb, "svc-stage-p", 1180, 656, 692, 376, "狀態流程階段", BLUE, "11 成功 / 1 失敗")
    pb.table(
        "svc-stage-table",
        *r,
        [
            ch("StatusStage", "StageLabel", "階段名稱"),
            c("StatusStage", "Caption"),
            ch("StatusStage", "StatusLabel", "狀態"),
            ch("StatusStage", "DurationMs", "耗時(ms)"),
            c("StatusStage", "Message"),
        ],
        [152, 168, 56, 82, 202],
        sort=("col", "StatusStage", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb


def page_assets():
    pb = PageBuilder(page_id("assets"), "03 資料資產與索引")
    accent = BLUE
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D03",
        "03 資料資產與索引",
        "追蹤判決與法規索引版本、Qdrant 集合、索引建置速度及法規落差，確保向量資產與現行條文一致。",
        3,
    )
    freshness_strip(pb, "D03")
    a = one("AssetSummary")
    kpi_row(
        pb,
        [
            ("judge-points", "判決索引總點數", f"judgments_current · v{a['JudgmentIndexVersion']}", "AssetSummary", "判決索引總點數", BLUE),
            ("legal-points", "法規索引總點數", f"legal_articles_current · v{a['LegalIndexVersion']}", "AssetSummary", "法規索引總點數", TEAL),
            ("legal-gap", "法規索引落差數", f"現行條文 {fint(a['LegalCurrentArticles'])} 筆", "AssetSummary", "法規索引落差數", RED),
            ("collections", "Qdrant 集合數", "含現行、歷史與備援集合", "QdrantCollection", "Qdrant集合總數", VIOLET),
            ("raw-gb", "原始封存容量GB", f"{a['RawArchiveCount']} 個原始封存", "AssetSummary", "原始封存容量GB", AMBER),
            ("storage", "儲存總容量GB", f"PostgreSQL + Qdrant + 專案檔案", "AssetSummary", "儲存總容量GB", TEAL),
        ],
    )

    top_y, top_h = 314, 350
    r = titled_panel(pb, "as-idxver", M, top_y, 560, top_h, "判決索引版本", BLUE, "5 筆")
    pb.table(
        "as-idxver-table",
        *r,
        [
            ch("IndexVersion", "VersionId", "版本"),
            ch("IndexVersion", "PhysicalCollection", "實體集合"),
            ch("IndexVersion", "StatusLabel", "狀態"),
            ch("IndexVersion", "IndexedCount", "已索引數"),
            ch("IndexVersion", "CoveragePercent", "覆蓋率"),
            ch("IndexVersion", "ActivatedAt", "啟用時間"),
        ],
        [50, 156, 58, 86, 64, 114],
        sort=("col", "IndexVersion", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "as-legalver", 620, top_y, 560, top_h, "法規索引版本", TEAL, "7 筆")
    pb.table(
        "as-legalver-table",
        *r,
        [
            ch("LegalIndexVersion", "VersionId", "版本"),
            ch("LegalIndexVersion", "PhysicalCollection", "實體集合"),
            ch("LegalIndexVersion", "StatusLabel", "狀態"),
            ch("LegalIndexVersion", "LawCount", "法規數"),
            ch("LegalIndexVersion", "IndexedCount", "已索引數"),
            ch("LegalIndexVersion", "CoveragePercent", "覆蓋率"),
        ],
        [48, 156, 58, 66, 100, 100],
        sort=("col", "LegalIndexVersion", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "as-legalmetric", 1192, top_y, 680, top_h, "法規索引關鍵指標", TEAL)
    pb.table(
        "as-legalmetric-table",
        *r,
        [
            ch("LegalIndexMetric", "Metric", "指標"),
            ch("LegalIndexMetric", "ValueText", "數值"),
            c("LegalIndexMetric", "Detail"),
        ],
        [160, 112, 376],
        sort=("col", "LegalIndexMetric", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
        wrap=True,
    )

    bot_y, bot_h = 676, 356
    r = titled_panel(pb, "as-qdrant", M, bot_y, 740, bot_h, "Qdrant 集合明細", VIOLET, "13 集合")
    pb.table(
        "as-qdrant-table",
        *r,
        [
            ch("QdrantCollection", "Collection", "集合名稱"),
            ch("QdrantCollection", "Kind", "類型"),
            ch("QdrantCollection", "Points", "點數"),
            ch("QdrantCollection", "VectorSize", "維度"),
            ch("QdrantCollection", "StatusLabel", "狀態"),
            ch("QdrantCollection", "CurrentFlag", "現行"),
        ],
        [252, 116, 104, 62, 66, 108],
        sort=("col", "QdrantCollection", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "as-buildrun", 800, bot_y, 1072, bot_h, "索引建置回合", BLUE, "10 回合")
    pb.table(
        "as-buildrun-table",
        *r,
        [
            ch("IndexBuildRun", "RunId", "回合"),
            ch("IndexBuildRun", "StartedAt", "開始時間"),
            ch("IndexBuildRun", "StatusLabel", "狀態"),
            ch("IndexBuildRun", "Model", "模型"),
            ch("IndexBuildRun", "BuildMode", "模式"),
            ch("IndexBuildRun", "IndexedCount", "已索引數"),
            ch("IndexBuildRun", "ScannedCount", "掃描數"),
            ch("IndexBuildRun", "DurationSec", "耗時(s)"),
            ch("IndexBuildRun", "PointsPerSec", "索引速度(點/秒)"),
            ch("IndexBuildRun", "BatchAvgMs", "批次平均(ms)"),
        ],
        [70, 140, 64, 120, 80, 108, 104, 90, 130, 134],
        sort=("col", "IndexBuildRun", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb


def page_pipeline():
    pb = PageBuilder(page_id("pipeline"), "04 資料管線與下載更新")
    accent = TEAL
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D02",
        "04 資料管線與下載更新",
        "掌握資料下載、前處理、索引階段與近期執行結果，快速定位長時間流程與可更新來源。",
        4,
    )
    freshness_strip(pb, "D02")
    kpi_row(
        pb,
        [
            ("wf-total", "工作流程總數", "下載／處理／索引流程", "Workflow", "工作流程總數", TEAL),
            ("wf-long", "長時間流程數", "需留意耗時與中斷風險", "Workflow", "長時間流程數", AMBER),
            ("upd", "可更新來源數", "命令來源有新版本", "UpdateSource", "可更新來源數", CORAL),
            ("dc-total", "資料檢查項目數", "369 個月與法院正規化等", "DataCheck", "資料檢查項目數", BLUE),
            ("dc-bad", "資料檢查異常數", "待更新／可更新項目", "DataCheck", "資料檢查異常數", RED),
            ("recent-ok", "近期執行成功數", "近 10 筆執行紀錄", "RecentRun", "近期執行成功數", GREEN),
        ],
    )

    # Left column
    r = titled_panel(pb, "pl-stage-p", M, 314, 864, 268, "狀態流程（/api/status）", TEAL, "12 階段")
    pb.table(
        "pl-stage-table",
        *r,
        [
            ch("StatusStage", "StageLabel", "階段名稱"),
            ch("StatusStage", "StatusLabel", "狀態"),
            ch("StatusStage", "DurationMs", "耗時(ms)"),
            c("StatusStage", "Message"),
        ],
        [214, 64, 92, 462],
        sort=("col", "StatusStage", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "pl-check-p", M, 594, 864, 222, "資料檢查（DataCheck）", BLUE, "8 正常 / 2 異常")
    pb.table(
        "pl-check-table",
        *r,
        [
            ch("DataCheck", "CheckName", "檢查項目"),
            ch("DataCheck", "Scope", "範圍"),
            ch("DataCheck", "StatusLabel", "狀態"),
            ch("DataCheck", "ProblemCount", "問題數"),
            c("DataCheck", "Detail"),
        ],
        [142, 112, 62, 60, 456],
        sort=("col", "DataCheck", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "pl-update-p", M, 828, 424, 204, "下載更新來源", CORAL, "1 可更新")
    pb.table(
        "pl-update-table",
        *r,
        [
            ch("UpdateSource", "SourceLabel", "來源"),
            ch("UpdateSource", "StatusLabel", "狀態"),
            ch("UpdateSource", "UpdateFlag", "更新"),
            ch("UpdateSource", "LocalVersion", "版本"),
            c("UpdateSource", "Message"),
        ],
        [46, 54, 42, 40, 210],
        sort=("col", "UpdateSource", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
        wrap=True,
    )
    r = titled_panel(pb, "pl-branch-p", 484, 828, 428, 204, "分支狀態", TEAL, "3 分支")
    pb.table(
        "pl-branch-table",
        *r,
        [
            ch("BranchStatus", "BranchLabel", "分支"),
            ch("BranchStatus", "ActiveFlag", "活躍"),
            ch("BranchStatus", "LastStatusLabel", "結果"),
            ch("BranchStatus", "LastTitle", "最近工作"),
            ch("BranchStatus", "LastFinishedAt", "完成時間"),
            ch("BranchStatus", "LastDurationSec", "耗時(s)"),
        ],
        [48, 44, 44, 124, 92, 44],
        sort=("col", "BranchStatus", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )

    # Right column
    r = titled_panel(pb, "pl-wf-p", 924, 314, 948, 226, "工作流程清單", TEAL, "9 流程 · 7 長時間")
    pb.table(
        "pl-wf-table",
        *r,
        [
            ch("Workflow", "WorkflowId", "流程代碼"),
            ch("Workflow", "Label", "流程名稱"),
            ch("Workflow", "BranchLabel", "分支"),
            ch("Workflow", "StageLabel", "階段"),
            ch("Workflow", "Program", "執行指令"),
        ],
        [144, 104, 74, 56, 538],
        sort=("col", "Workflow", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "pl-idxstage-p", 924, 552, 948, 222, "索引階段（IndexStage）", BLUE, "9 階段")
    pb.table(
        "pl-idxstage-table",
        *r,
        [
            ch("IndexStage", "StageLabel", "階段名稱"),
            ch("IndexStage", "StatusLabel", "狀態"),
            ch("IndexStage", "DurationMs", "耗時(ms)"),
            c("IndexStage", "Detail"),
        ],
        [258, 64, 90, 504],
        sort=("col", "IndexStage", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "pl-recent-p", 924, 786, 948, 246, "近期執行紀錄", TEAL, "10 筆")
    pb.table(
        "pl-recent-table",
        *r,
        [
            ch("RecentRun", "BranchLabel", "分支"),
            ch("RecentRun", "Kind", "類型"),
            ch("RecentRun", "Title", "標題"),
            ch("RecentRun", "StatusLabel", "狀態"),
            ch("RecentRun", "StartedAt", "開始時間"),
            ch("RecentRun", "DurationSec", "耗時(s)"),
            ch("RecentRun", "Message", "訊息"),
        ],
        [82, 58, 198, 58, 126, 66, 328],
        sort=("col", "RecentRun", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb

# ---------------------------------------------------------------------------
# Pages 05-08
# ---------------------------------------------------------------------------


def page_quality():
    pb = PageBuilder(page_id("quality"), "05 資料品質")
    accent = AMBER
    qs = one("QualityStats")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D04",
        "05 資料品質",
        "完整檢視判決資料品質掃描：重複、缺漏、匹配率與向量覆蓋率，並標示快照時效風險。",
        5,
    )
    freshness_strip(pb, "D04")
    kpi_row(
        pb,
        [
            ("rows", "品質掃描列數", f"唯一 JID {fint(qs['UniqueJids'])}", "QualityStats", "品質掃描列數", BLUE),
            ("dup-jid", "品質重複JID列數", f"重複群組 {fint(qs['DuplicateJidGroups'])}", "QualityStats", "品質重複JID列數", AMBER),
            ("no-court", "品質缺法院列數", f"缺正規化 {fint(qs['MissingNormalizedRows'])} 列", "QualityStats", "品質缺法院列數", CORAL),
            ("no-pdf", "品質缺PDF比例", f"缺 PDF {fint(qs['MissingPdfRows'])} 列", "QualityStats", "品質缺PDF比例", RED),
            ("match", "品質匹配率", f"匹配 {fint(qs['MatchedRows'])} 列", "QualityStats", "品質匹配率", TEAL),
            ("vector", "品質向量覆蓋率", f"{fint(qs['VectorIndexed'])} / {fint(qs['VectorTotal'])}", "QualityStats", "品質向量覆蓋率", GREEN),
        ],
    )

    top_y, top_h = 314, 300
    r = titled_panel(pb, "qu-check-p", M, top_y, 900, top_h, "品質檢查項目", AMBER, f"快照 {qs['GeneratedAt']}")
    pb.table(
        "qu-check-table",
        *r,
        [
            ch("QualityCheck", "Label", "檢查項目"),
            ch("QualityCheck", "SeverityLabel", "嚴重度"),
            ch("QualityCheck", "CountValue", "異常列數"),
            ch("QualityCheck", "PercentValue", "百分比"),
            ch("QualityCheck", "Description", "說明"),
        ],
        [176, 68, 78, 70, 476],
        sort=("col", "QualityCheck", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "qu-summary-p", 960, top_y, 912, top_h, "品質概況摘要", BLUE)
    q_snap = next(s for s in ROWS["Snapshot"] if s["DomainCode"] == "D04")
    fresh = q_snap["Freshness"] == "正常"
    summary_box(
        pb,
        "qu-summary-text",
        r,
        [
            (
                f"掃描時間 {qs['GeneratedAt']}：快照新鮮（D04 {q_snap['Freshness']}，{q_snap['AgeHours']:.2f} 小時前擷取）。"
                if fresh
                else f"掃描時間 {qs['GeneratedAt']}：快照{q_snap['Freshness']}（D04），建議重新執行品質掃描。",
                {"bold": True, "color": TEAL if fresh else AMBER},
            ),
            f"掃描 {fint(qs['Rows'])} 列、唯一 JID {fint(qs['UniqueJids'])}；日期範圍 {qs['DateMin']} ～ {qs['DateMax']}，原始檔 {qs['RawFiles']} 個（{qs['CompressedGB']:.2f} GB）。",
            f"重複：JID 重複列 {fint(qs['DuplicateJidRows'])} 列、重複內容 {fint(qs['DuplicateContentRows'])} 列（{fpct(qs['DuplicateContentPct'], 2)}）。",
            f"缺漏：法院 {fint(qs['MissingCourtRows'])}、標題 {fint(qs['MissingTitleRows'])}、PDF {fint(qs['MissingPdfRows'])}（{fpct(qs['MissingPdfPct'], 2)}）、短全文 {fint(qs['ShortTextRows'])}。",
            f"匹配與索引：匹配率 {fpct(qs['MatchRate'], 2)}（{fint(qs['MatchedRows'])} 列）；PostgreSQL 覆蓋 {fpct(qs['PostgresCoverage'])}、向量覆蓋 {fpct(qs['VectorCoverage'])}。",
            f"品質檢查結果：嚴重 {qs['DangerCount']}、警告 {qs['WarningCount']}、資訊 {qs['InfoCount']}、正常 {qs['OkCount']}；掃描耗時 {fint(qs['ScanDurationMs'])} ms。",
            (
                "注意：缺 PDF 比例偏高，建議持續追蹤並評估是否影響檢索。"
                if fresh
                else "注意：缺 PDF 比例偏高且品質快照陳舊，建議優先重跑 /api/quality 再據以修補資料。",
                {"color": AMBER},
            ),
        ],
        size=8.5,
    )

    by, bh = 626, 406
    charts = [
        ("court", "法院分布（Top 10）", "QualityCourt", L["Label"], "法院列數", BLUE, 10),
        ("law", "法規分布（Top 10）", "QualityLaw", L["Label"], "法規列數", TEAL, 10),
        ("title", "標題分布（Top 8）", "QualityTitle", L["Label"], "標題列數", VIOLET, 8),
        ("year", "年度分布（11 年）", "QualityYear", L["Label"], "年度列數", CORAL, 11),
    ]
    for i, (key, title, entity, cat, measure, color, _n) in enumerate(charts):
        x = M + i * 459
        r = titled_panel(pb, f"qu-{key}-p", x, by, 447, bh, title, color)
        pb.bar_chart(
            f"qu-{key}-chart",
            r[0],
            r[1] + 2,
            r[2],
            r[3] - 4,
            entity,
            cat,
            entity,
            measure,
            color,
            desc=True,
            category_font_size=7.5,
            label_size=7,
        )
    return pb


def page_version():
    pb = PageBuilder(page_id("version"), "06 版本治理")
    accent = VIOLET
    vs = one("VersionSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D05",
        "06 版本治理",
        "追蹤判決快照、變更事件、月份差異與稽核紀錄，掌握資料版本演進與異常變更。",
        6,
    )
    freshness_strip(pb, "D05")
    kpi_row(
        pb,
        [
            ("snapshots", "判決快照數", f"現行 {vs['CurrentSnapshots']} · 歷史版本 {vs['HistoricalVersions']}", "VersionSummary", "判決快照總數", VIOLET),
            ("changes", "變更事件總數", f"新增 {fint(vs['AddedEvents'])} · 修改 {vs['ModifiedEvents']} · 刪除 {vs['RemovedEvents']}", "VersionSummary", "變更事件總數", BLUE),
            ("months", "追蹤月份總數", f"最新月份 {vs['LatestMonth']}", "VersionSummary", "追蹤月份總數", TEAL),
            ("latest-add", "最新月份新增總數", f"最新月份修改 {vs['LatestMonthModified']} · 刪除 {vs['LatestMonthRemoved']}", "VersionSummary", "最新月份新增總數", GREEN),
            ("deltas", "差異快照總數", f"稽核快照 {vs['AuditSnapshots']}", "VersionSummary", "差異快照總數", AMBER),
            ("audits", "稽核事件總數", f"最新事件 #{vs['LatestEventId']}", "VersionSummary", "稽核事件總數", CORAL),
        ],
    )

    # Left column
    r = titled_panel(pb, "ve-type-p", M, 314, 640, 200, "變更類型占比", VIOLET)
    pb.donut_chart(
        "ve-type-donut",
        r[0] + 4,
        r[1] + 2,
        r[2] - 8,
        r[3] - 4,
        "VersionType",
        L["Label"],
        "VersionType",
        "版本事件總數",
        legend_font_size=8.5,
    )
    r = titled_panel(pb, "ve-month-p", M, 526, 640, 240, "月份變更量（Top 12）", BLUE)
    pb.bar_chart(
        "ve-month-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "VersionMonth",
        L["Label"],
        "VersionMonth",
        "月份變更合計",
        BLUE,
        desc=True,
        category_font_size=7.5,
        label_size=7,
    )
    r = titled_panel(pb, "ve-metric-p", M, 778, 640, 254, "版本治理指標", TEAL)
    pb.table(
        "ve-metric-table",
        *r,
        [
            ch("VersionMetric", "MetricLabel", "指標"),
            ch("VersionMetric", "ValueText", "數值"),
            c("VersionMetric", "Detail"),
        ],
        [124, 104, 380],
        sort=("col", "VersionMetric", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
        wrap=True,
    )

    # Right column
    r = titled_panel(pb, "ve-delta-p", 700, 314, 1172, 320, "月份差異快照（Top 12）", VIOLET, "91 筆差異快照")
    pb.table(
        "ve-delta-table",
        *r,
        [
            ch("VersionDeltaTop", "DeltaId", "代碼"),
            ch("VersionDeltaTop", "IssueMonth", "期別"),
            ch("VersionDeltaTop", "Added", "新增"),
            ch("VersionDeltaTop", "Modified", "修改"),
            ch("VersionDeltaTop", "Removed", "刪除"),
            ch("VersionDeltaTop", "TotalChanges", "總變更"),
            ch("VersionDeltaTop", "FromArchive", "來源封存"),
            ch("VersionDeltaTop", "ToArchive", "目標封存"),
            ch("VersionDeltaTop", "CreatedAt", "建立時間"),
        ],
        [60, 70, 70, 56, 56, 84, 290, 290, 164],
        sort=("col", "VersionDeltaTop", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "ve-event-p", 700, 646, 1172, 386, "近期變更事件", BLUE, f"{len(ROWS['VersionEvent'])} 筆 · 依事件編號遞減")
    pb.table(
        "ve-event-table",
        *r,
        [
            ch("VersionEvent", "EventId", "事件編號"),
            ch("VersionEvent", "Jid", "判決字號"),
            ch("VersionEvent", "IssueMonth", "期別"),
            ch("VersionEvent", "ChangeTypeLabel", "變更類型"),
            ch("VersionEvent", "ChangedFieldsText", "變更欄位"),
            ch("VersionEvent", "FormattingFlag", "格式變更"),
            ch("VersionEvent", "DetectedAt", "偵測時間"),
            ch("VersionEvent", "Court", "法院"),
            ch("VersionEvent", "Title", "標題"),
            ch("VersionEvent", "CitationCount", "引用次數"),
        ],
        [92, 240, 72, 68, 130, 74, 126, 130, 94, 114],
        sort=("col", "VersionEvent", L["EventId"], "Descending"),
        font_size=8,
        header_size=8,
    )
    return pb


def page_feedback():
    pb = PageBuilder(page_id("feedback"), "07 RAG 品質與回饋")
    accent = CORAL
    fb = one("FeedbackSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D06",
        "07 RAG 品質與回饋",
        "從使用者回饋、原因分類到高風險候選，全面檢視 RAG 回答品質與待改善閉環。",
        7,
    )
    freshness_strip(pb, "D06")
    kpi_row(
        pb,
        [
            ("fb-total", "回饋總數", f"新回饋 {fb['NewCount']} · 可行動 {fb['Actionable']}", "FeedbackSummary", "回饋總數", CORAL),
            ("fb-rate", "整體不滿意率", f"滿意 {fb['Satisfied']} · 不滿意 {fb['Unsatisfied']}", "FeedbackSummary", "整體不滿意率", RED),
            ("fb-7d", "近7日回饋數", f"近 7 日可行動 {fb['Last7Actionable']}", "FeedbackSummary", "近7日回饋數", TEAL),
            ("fb-cand", "待審查候選數", f"已掃描 {fb['ReviewScanned']} 次", "FeedbackSummary", "待審查候選數", VIOLET),
            ("fb-risk", "候選最高風險分", "風險分數 0–100", "FeedbackSummary", "候選最高風險分", AMBER),
            ("fb-unrev", "累計未審次數", f"掃描 {fb['ReviewScanned']} · 未審 {fb['UnreviewedReviews']}", "FeedbackSummary", "累計未審次數", BLUE),
        ],
    )

    # Left
    r = titled_panel(pb, "fb-reason-p", M, 314, 600, 250, "回饋原因分布", CORAL, "5 類原因")
    pb.donut_chart(
        "fb-reason-donut",
        r[0] + 4,
        r[1] + 2,
        r[2] - 8,
        r[3] - 4,
        "FeedbackReason",
        L["Label"],
        "FeedbackReason",
        "原因回饋合計",
        legend_font_size=8.5,
    )
    r = titled_panel(pb, "fb-metric-p", M, 576, 600, 456, "回饋治理指標", BLUE)
    pb.table(
        "fb-metric-table",
        *r,
        [
            ch("FeedbackMetric", "MetricLabel", "指標"),
            ch("FeedbackMetric", "ValueText", "數值"),
            c("FeedbackMetric", "Detail"),
        ],
        [128, 114, 326],
        sort=("col", "FeedbackMetric", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
        wrap=True,
    )

    # Right
    r = titled_panel(pb, "fb-risk-p", 660, 314, 420, 214, "候選風險分布", VIOLET, "20 筆")
    pb.donut_chart(
        "fb-risk-donut",
        r[0] + 4,
        r[1] + 0,
        r[2] - 8,
        r[3] - 2,
        "ReviewCandidate",
        L["RiskLevel"],
        "ReviewCandidate",
        "候選總數",
        legend_font_size=8.5,
    )
    r = titled_panel(pb, "fb-summary-p", 1092, 314, 780, 214, "回饋與審查摘要", CORAL)
    top_reason = sorted(ROWS["FeedbackReason"], key=lambda x: x["CountValue"], reverse=True)[0]
    cands = ROWS["ReviewCandidate"]
    high = sum(1 for x in cands if x["RiskLevel"] == "高")
    medium = sum(1 for x in cands if x["RiskLevel"] == "中")
    summary_box(
        pb,
        "fb-summary-text",
        r,
        [
            (f"回饋 {fb['Total']} 筆、不滿意 {fb['Unsatisfied']} 筆（{fpct(fb['UnsatisfiedRate'])}）；近 7 日 {fb['Last7Feedback']} 筆、可行動 {fb['Actionable']} 筆。", {"bold": True}),
            f"閉環評估：評估 {fb['Evaluations']}、實驗 {fb['Experiments']}、開放議題 {fb['OpenIssues']}；尚無量化驗證。",
            f"審查候選 {fb['ReviewCandidates']} 筆：高風險 {high} 筆、中風險 {medium} 筆；最高風險 {fb['MaxRiskScore']} 分，累計未審 {fb['UnreviewedReviews']} 次。",
            f"首要原因：{top_reason['Label']} {top_reason['CountValue']} 次（{fpct(top_reason['Share'])}），共 {fb['ReasonCount']} 類原因。",
            ("建議：優先處理高風險候選、檢視 retrieval unavailable 與 citation audit unsupported，並建立回饋到修正的閉環機制。", {"color": BLUE}),
        ],
        size=8.5,
    )
    r = titled_panel(pb, "fb-cand-p", 660, 540, 1212, 492, "審查候選清單", VIOLET, "依風險排序 · 20 筆")
    pb.table(
        "fb-cand-table",
        *r,
        [
            ch("ReviewCandidate", "ReviewId", "審查編號"),
            ch("ReviewCandidate", "Question", "問題"),
            ch("ReviewCandidate", "RiskScore", "風險分"),
            ch("ReviewCandidate", "RiskLevel", "等級"),
            ch("ReviewCandidate", "ReviewStatusLabel", "狀態"),
            ch("ReviewCandidate", "CreatedAt", "建立時間"),
            ch("ReviewCandidate", "LlmModel", "模型"),
            ch("ReviewCandidate", "RetrievalStatus", "檢索"),
            ch("ReviewCandidate", "RetrievalHits", "命中"),
            ch("ReviewCandidate", "Reasons", "風險原因"),
        ],
        [84, 190, 64, 58, 66, 126, 80, 76, 60, 376],
        sort=("col", "ReviewCandidate", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb


def page_benchmark():
    pb = PageBuilder(page_id("benchmark"), "08 題庫與評測")
    accent = VIOLET
    bs = one("BenchmarkSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D07",
        "08 題庫與評測",
        "檢視題庫狀態、標籤分布、基準測試回合與留存覆蓋缺口，追蹤 RAG 評測品質。",
        8,
    )
    freshness_strip(pb, "D07")
    kpi_row(
        pb,
        [
            ("qb-total", "題庫題目總數", f"已接受 {bs['QbAccepted']} · 待修改 {bs['QbChangesRequested']} · 待審 {bs['QbPending']}", "QuestionBankStat", "題庫題目總數", VIOLET),
            ("bench-runs", "基準測試回合數", f"測試套件 {bs['SuiteCount']} 個", "BenchmarkRun", "基準測試回合數", BLUE),
            ("article-recall", "最新評測條文召回率", f"最新回合 #{bs['LatestRunId']} · 法規召回 {fpct(bs['LatestLawRecall'])}", "BenchmarkSummary", "最新評測條文召回率", RED),
            ("citation-valid", "最新評測引用正確率", f"最新回合 P50 {fint(bs['LatestP50Ms'])} ms", "BenchmarkSummary", "最新評測引用正確率", AMBER),
            ("holdout-gap", "留存缺口總數", f"留存 {bs['HoldoutHoldout']} · 共用 {bs['HoldoutShared']} · 狀態 {bs['HoldoutStatus']}", "HoldoutCoverage", "留存缺口總數", CORAL),
            ("latest-total", "最新評測總題數", f"成功 {bs['LatestSuccess']} / {bs['LatestTotal']}", "BenchmarkSummary", "最新評測總題數", TEAL),
        ],
    )

    top_y, top_h = 314, 302
    r = titled_panel(pb, "bm-qbstat-p", M, top_y, 520, top_h, "題庫狀態分布", VIOLET)
    pb.donut_chart(
        "bm-qbstat-donut",
        r[0] + 4,
        r[1] + 4,
        r[2] - 8,
        r[3] - 8,
        "QuestionBankStat",
        L["Label"],
        "QuestionBankStat",
        "題庫題數",
        legend_font_size=9,
    )
    r = titled_panel(pb, "bm-qbtag-p", 580, top_y, 580, top_h, "題庫標籤分布", BLUE, "12 標籤")
    pb.bar_chart(
        "bm-qbtag-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "QuestionBankTag",
        L["Tag"],
        "QuestionBankTag",
        "標籤題數合計",
        BLUE,
        desc=True,
        category_font_size=7.5,
        label_size=7,
    )
    r = titled_panel(pb, "bm-suite-p", 1172, top_y, 700, top_h, "測試套件與基準摘要", VIOLET, "2 套件")
    pb.table(
        "bm-suite-table",
        r[0],
        r[1],
        r[2],
        108,
        [
            ch("BenchmarkSuite", "SuiteId", "編號"),
            ch("BenchmarkSuite", "Name", "套件名稱"),
            ch("BenchmarkSuite", "Tier", "等級"),
            ch("BenchmarkSuite", "Version", "版本"),
            ch("BenchmarkSuite", "StatusLabel", "狀態"),
            ch("BenchmarkSuite", "ItemCount", "題數"),
            ch("BenchmarkSuite", "CreatedBy", "建立者"),
            ch("BenchmarkSuite", "FrozenAt", "凍結時間"),
        ],
        [48, 208, 44, 40, 56, 44, 104, 124],
        sort=("col", "BenchmarkSuite", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    summary_box(
        pb,
        "bm-suite-summary",
        (r[0], r[1] + 114, r[2], r[3] - 114),
        [
            (f"最新回合 #{bs['LatestRunId']}：{bs['LatestSuccess']}/{bs['LatestTotal']} 完成；法規召回 {fpct(bs['LatestLawRecall'])}、條文召回 {fpct(bs['LatestArticleRecall'])}、引用正確 {fpct(bs['LatestCitationValidRate'])}。", {"bold": True}),
            f"延遲 P50 {fint(bs['LatestP50Ms'])}ms、P95 {fint(bs['LatestP95Ms'])}ms；可評測 {bs['QbBenchmarkReady']} 題，留存狀態 {bs['HoldoutStatus']}（留存 {bs['HoldoutHoldout']}、缺口 {bs['HoldoutGaps']}）。",
            ("待補齊：建立 holdout 留存集、提升條文召回率與引用正確率，再執行下一輪基準測試。", {"color": AMBER}),
        ],
        size=8,
    )

    by, bh = 628, 404
    r = titled_panel(pb, "bm-run-p", M, by, 760, bh, "基準測試回合", BLUE, "6 回合")
    pb.table(
        "bm-run-table",
        *r,
        [
            ch("BenchmarkRun", "RunId", "回合"),
            ch("BenchmarkRun", "Label", "測試名稱"),
            ch("BenchmarkRun", "StatusLabel", "狀態"),
            ch("BenchmarkRun", "TotalCases", "題數"),
            ch("BenchmarkRun", "CompletedCases", "完成"),
            ch("BenchmarkRun", "LawRecall", "法規召回"),
            ch("BenchmarkRun", "ArticleRecall", "條文召回"),
            ch("BenchmarkRun", "CitationValidRate", "引用正確"),
            ch("BenchmarkRun", "P50Ms", "P50 毫秒"),
            ch("BenchmarkRun", "LlmModel", "模型"),
        ],
        [44, 212, 52, 48, 44, 66, 66, 66, 62, 68],
        sort=("col", "BenchmarkRun", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
        wrap=True,
    )
    r = titled_panel(pb, "bm-stage-p", 820, by, 520, bh, "評測階段耗時", TEAL, "10 階段")
    pb.table(
        "bm-stage-table",
        *r,
        [
            ch("BenchmarkStage", "Label", "階段"),
            ch("BenchmarkStage", "CountValue", "次數"),
            ch("BenchmarkStage", "MeanMs", "平均(ms)"),
            ch("BenchmarkStage", "P50Ms", "P50 毫秒"),
            ch("BenchmarkStage", "P95Ms", "P95 毫秒"),
        ],
        [146, 70, 90, 90, 92],
        sort=("col", "BenchmarkStage", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "bm-holdout-p", 1352, by, 520, bh, "留存覆蓋缺口", CORAL, "23 維度")
    pb.table(
        "bm-holdout-table",
        *r,
        [
            ch("HoldoutCoverage", "DimLabel", "維度"),
            ch("HoldoutCoverage", "KeyLabel", "鍵值"),
            ch("HoldoutCoverage", "Shared", "共用"),
            ch("HoldoutCoverage", "Holdout", "留存"),
            ch("HoldoutCoverage", "Gap", "缺口"),
        ],
        [110, 168, 66, 66, 78],
        sort=("col", "HoldoutCoverage", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb

# ---------------------------------------------------------------------------
# Pages 09-13 and main
# ---------------------------------------------------------------------------


def page_performance():
    pb = PageBuilder(page_id("performance"), "09 效能與模型服務")
    accent = BLUE
    ps = one("PerformanceSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D08",
        "09 效能與模型服務",
        "掌握 API 與 RAG 流程效能、索引建置速度、模型端點健康與備援路由狀態。",
        9,
    )
    freshness_strip(pb, "D08")
    kpi_row(
        pb,
        [
            ("perf-total", "效能紀錄總數", f"樣本 {ps['SampleSize']} · 平均 {ps['AvgSegments']} 流程段", "PerformanceSummary", "效能紀錄總數", BLUE),
            ("success-rate", "平均成功率", f"P95 {fint(ps['P95Ms'])} ms", "PerformanceSummary", "平均成功率", TEAL),
            ("avg-ms", "平均耗時毫秒", f"用戶端平均 {fint(ps['ClientAvgMs'])} ms", "PerformanceSummary", "平均耗時毫秒", AMBER),
            ("idx-speed", "最新索引速度", f"最新索引 {fint(ps['LatestDurationSec'])} 秒", "PerformanceSummary", "最新索引速度", VIOLET),
            ("idx-points", "最新索引總點數", f"平均速度 {fnum(ps['AvgPointsPerSec'], 2)} 點/秒", "PerformanceSummary", "最新索引總點數", BLUE),
            ("degraded", "模型端點降級數", "x570 主要端點離線 · 本機 fallback", "LlmProvider", "模型端點降級數", CORAL),
        ],
    )

    r = titled_panel(pb, "pf-endpoint-p", M, 314, 640, 300, "端點呼叫分布（Top 8）", BLUE)
    pb.bar_chart(
        "pf-endpoint-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "PerformanceEndpoint",
        L["Label"],
        "PerformanceEndpoint",
        "端點呼叫合計",
        BLUE,
        desc=True,
        category_font_size=7.5,
        label_size=7,
    )
    r = titled_panel(pb, "pf-segment-p", M, 626, 640, 406, "流程段平均耗時", VIOLET, "10 流程段")
    pb.bar_chart(
        "pf-segment-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "PerformanceSegment",
        L["Label"],
        "PerformanceSegment",
        "流程段平均毫秒",
        VIOLET,
        desc=True,
        category_font_size=8,
        label_size=7.5,
    )

    # Middle column
    r = titled_panel(pb, "pf-llm-p", 700, 314, 560, 356, "模型端點狀態", CORAL, "3 正常 / 3 降級")
    pb.table(
        "pf-llm-table",
        *r,
        [
            ch("LlmProvider", "Component", "元件"),
            ch("LlmProvider", "Host", "主機"),
            ch("LlmProvider", "Role", "角色"),
            ch("LlmProvider", "Model", "模型"),
            ch("LlmProvider", "Status", "狀態"),
            ch("LlmProvider", "LatencyMs", "延遲(ms)"),
            ch("LlmProvider", "Detail", "明細"),
        ],
        [54, 58, 46, 78, 52, 62, 178],
        sort=("col", "LlmProvider", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
        wrap=True,
    )
    r = titled_panel(pb, "pf-llamahost-p", 700, 682, 560, 170, "Llama 推論主機", TEAL, "2 主機")
    pb.table(
        "pf-llamahost-table",
        *r,
        [
            ch("LlamaHost", "Name", "主機"),
            ch("LlamaHost", "ActiveFlag", "使用狀態"),
            ch("LlamaHost", "Status", "狀態"),
            ch("LlamaHost", "ModelsText", "可用模型"),
            ch("LlamaHost", "Detail", "明細"),
        ],
        [76, 58, 54, 132, 208],
        sort=("col", "LlamaHost", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
        wrap=True,
    )
    r = titled_panel(pb, "pf-summary-p", 700, 864, 560, 168, "效能摘要", BLUE)
    summary_box(
        pb,
        "pf-summary-text",
        r,
        [
            (f"效能紀錄 {fint(ps['Total'])} 筆，成功率 {fpct(ps['SuccessRate'])}，平均 {fint(ps['AvgMs'])} ms；平均 {ps['AvgSegments']} 流程段、最大 {ps['FlowMaxSegments']} 段。", {"bold": True}),
            f"索引建置 {ps['IndexRunCount']} 回合：最新 {fint(ps['LatestIndexed'])} 點、{fnum(ps['LatestPointsPerSec'], 2)} 點/秒（{fint(ps['LatestDurationSec'])} 秒、{fint(ps['LatestBatchCount'])} 批次）。",
            f"用戶端樣本 {ps['ClientSamples']}、平均 {fint(ps['ClientAvgMs'])} ms、渲染 {fint(ps['ClientRenderMs'])} ms；最慢 {ps['SlowestName']}（{fnum(ps['SlowestMs'], 1)} ms）。",
        ],
        size=8.5,
    )

    r = titled_panel(pb, "pf-record-p", 1272, 314, 600, 718, "效能紀錄（近期 25 筆）", BLUE, "共 23,921 筆")
    pb.table(
        "pf-record-table",
        *r,
        [
            ch("PerformanceRecord", "RecordId", "編號"),
            ch("PerformanceRecord", "Method", "方法"),
            ch("PerformanceRecord", "Path", "路徑"),
            ch("PerformanceRecord", "StatusLabel", "狀態"),
            ch("PerformanceRecord", "StatusCode", "代碼"),
            ch("PerformanceRecord", "DurationMs", "耗時(ms)"),
            ch("PerformanceRecord", "FlowSegments", "流程段數"),
        ],
        [58, 46, 224, 54, 50, 72, 64],
        sort=("col", "PerformanceRecord", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    return pb


def page_system():
    pb = PageBuilder(page_id("system"), "10 系統健康與資源")
    accent = TEAL
    sy = one("SystemSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D09",
        "10 系統健康與資源",
        "檢視主機 CPU／記憶體／磁碟、Docker 容器、PostgreSQL 資料表與儲存卷使用情形。",
        10,
    )
    freshness_strip(pb, "D09")
    kpi_row(
        pb,
        [
            ("cpu", "CPU使用率", f"{sy['CpuCores']} 核 · load {sy['Load1']}", "SystemSummary", "CPU使用率", BLUE),
            ("mem", "系統記憶體使用率", f"{sy['MemUsedGB']} / {sy['MemTotalGB']} GB", "SystemSummary", "系統記憶體使用率", TEAL),
            ("disk", "系統磁碟使用率", f"可用 {sy['DiskFreeGB']} GB", "SystemSummary", "系統磁碟使用率", AMBER),
            ("project", "專案容量GB", f"Qdrant {sy['QdrantVolumeGB']} GB · PG {sy['PostgresStorageGB']} GB", "SystemSummary", "專案容量GB", VIOLET),
            ("docker", "Docker容器數", f"映像 {sy['DockerImagesGB']} GB · 磁碟區 {sy['DockerVolumesGB']} GB", "SystemSummary", "Docker容器數", CORAL),
            ("pg", "PostgreSQL儲存GB", f"Qdrant 集合 {sy['QdrantCollections']} 個", "SystemSummary", "PostgreSQL儲存GB", GREEN),
        ],
    )

    r = titled_panel(pb, "sy-metric-p", M, 314, 600, 430, "系統指標", TEAL, sy["Hostname"])
    pb.table(
        "sy-metric-table",
        *r,
        [
            ch("SystemMetric", "MetricLabel", "指標"),
            ch("SystemMetric", "ValueText", "數值"),
            ch("SystemMetric", "Detail", "明細"),
        ],
        [104, 172, 292],
        sort=("col", "SystemMetric", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
        wrap=True,
    )
    r = titled_panel(pb, "sy-summary-p", M, 756, 600, 276, "系統摘要", BLUE)
    summary_box(
        pb,
        "sy-summary-text",
        r,
        [
            (f"{sy['Hostname']} · {sy['PlatformFull']}", {"bold": True}),
            f"Python {sy['PythonVersion']} · 執行 {sy['UptimeHours']} 小時 · {sy['Processes']} 個行程",
            f"CPU {fpct(sy['CpuPercent'])}（{sy['CpuCores']} 核）；load 1/5/15：{sy['Load1']} / {sy['Load5']} / {sy['Load15']}",
            f"記憶體 {sy['MemUsedGB']} / {sy['MemTotalGB']} GB（{fpct(sy['MemPercent'])}）；swap {fpct(sy['SwapPercent'])}",
            f"磁碟 {sy['DiskUsedTB']} / {sy['DiskTotalTB']} TB（{fpct(sy['DiskPercent'])}）；可用 {sy['DiskFreeGB']} GB",
            f"專案 {sy['ProjectTotalGB']} GB · PostgreSQL {sy['PostgresStorageGB']} GB · Qdrant 卷 {sy['QdrantVolumeGB']} GB",
            f"Docker：{sy['DockerContainers']} 容器 · Volumes {sy['DockerVolumesGB']} GB · Images {sy['DockerImagesGB']} GB · Build cache {sy['BuildCacheGB']} GB",
            f"Parquet {sy['ParquetGB']} GB · 應用程式記憶體 {sy['AppMB']} MB",
        ],
        size=8.5,
    )

    r = titled_panel(pb, "sy-docker-p", 660, 314, 640, 330, "Docker 容器", CORAL, "6 容器")
    pb.table(
        "sy-docker-table",
        *r,
        [
            ch("DockerContainer", "Name", "容器名稱"),
            ch("DockerContainer", "StatusText", "狀態"),
            ch("DockerContainer", "MemoryUsedMB", "記憶體使用(MB)"),
            ch("DockerContainer", "SizeMB", "大小(MB)"),
        ],
        [210, 190, 108, 100],
        sort=("col", "DockerContainer", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "sy-database-p", 1312, 314, 560, 330, "PostgreSQL 資料表", BLUE, "6 資料表")
    pb.table(
        "sy-database-table",
        *r,
        [
            ch("DatabaseTable", "TableName", "資料表名稱"),
            ch("DatabaseTable", "SizeGB", "容量(GB)"),
            ch("DatabaseTable", "Bytes", "位元組"),
        ],
        [220, 130, 178],
        sort=("col", "DatabaseTable", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "sy-storage-p", 660, 656, 1212, 376, "儲存卷使用情形", VIOLET, "8 儲存卷")
    pb.table(
        "sy-storage-table",
        *r,
        [
            ch("StorageVolume", "StorageKey", "儲存代碼"),
            ch("StorageVolume", "Label", "名稱"),
            ch("StorageVolume", "Category", "類別"),
            ch("StorageVolume", "SizeGB", "容量(GB)"),
            ch("StorageVolume", "Bytes", "位元組"),
            ch("StorageVolume", "Detail", "明細"),
        ],
        [96, 176, 104, 88, 138, 578],
        sort=("col", "StorageVolume", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    return pb


def page_graph():
    pb = PageBuilder(page_id("graph"), "11 知識圖譜與本體")
    accent = VIOLET
    gs = one("GraphSummary")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D10",
        "11 知識圖譜與本體",
        "追蹤 Neo4j 引用圖譜節點、關係、本體定義與熱門法規／條文引用情形。",
        11,
    )
    freshness_strip(pb, "D10")
    kpi_row(
        pb,
        [
            ("g-judgments", "圖譜判決節點數", f"已引用 {fint(gs['CitedJudgments'])} · 未引用 {fint(gs['UncitedJudgments'])}", "GraphSummary", "圖譜判決節點數", VIOLET),
            ("g-rate", "圖譜引用判決比例", f"平均每判決 {fnum(gs['TotalCites'] / gs['TotalJudgments'], 2)} 次引用", "GraphSummary", "圖譜引用判決比例", TEAL),
            ("g-laws", "圖譜法規節點數", f"含條文法規 {fint(gs['LawsWithArticles'])}", "GraphSummary", "圖譜法規節點數", BLUE),
            ("g-articles", "圖譜條文節點數", f"熱門法規：{gs['TopLaw']}", "GraphSummary", "圖譜條文節點數", GREEN),
            ("g-cites", "圖譜引用總數", f"熱門條文：{gs['TopArticle']}", "GraphSummary", "圖譜引用總數", CORAL),
            ("g-rels", "圖譜關係總數", f"節點總數 {fint(gs['NodeTotal'])}", "GraphSummary", "圖譜關係總數", AMBER),
        ],
    )

    row2_y, row2_h = 314, 210
    panels = [
        ("gl", "圖譜節點標籤", VIOLET, [
            ch("GraphLabel", "Label", "節點"),
            ch("GraphLabel", "LabelZh", "中文"),
            ch("GraphLabel", "CountValue", "數量"),
            ch("GraphLabel", "Description", "說明"),
        ], [62, 60, 76, 217], "GraphLabel"),
        ("gr", "圖譜關係類型", BLUE, [
            ch("GraphRelationship", "Rel", "關係"),
            ch("GraphRelationship", "RelLabel", "說明"),
            ch("GraphRelationship", "FromLabel", "來源"),
            ch("GraphRelationship", "ToLabel", "目標"),
            ch("GraphRelationship", "Cardinality", "基數"),
            ch("GraphRelationship", "CountValue", "數量"),
        ], [72, 76, 64, 64, 56, 83], "GraphRelationship"),
        ("oc", "本體類別", TEAL, [
            ch("OntologyClass", "ClassName", "類別"),
            ch("OntologyClass", "LabelZh", "中文"),
            ch("OntologyClass", "SourceSystem", "來源"),
            ch("OntologyClass", "CountValue", "數量"),
            ch("OntologyClass", "Description", "說明"),
        ], [72, 64, 96, 64, 119], "OntologyClass"),
        ("or", "本體關係", CORAL, [
            ch("OntologyRelationship", "RelName", "關係"),
            ch("OntologyRelationship", "FromClass", "來源"),
            ch("OntologyRelationship", "ToClass", "目標"),
            ch("OntologyRelationship", "Cardinality", "基數"),
            ch("OntologyRelationship", "CountValue", "數量"),
            ch("OntologyRelationship", "Description", "說明"),
        ], [66, 58, 58, 52, 60, 121], "OntologyRelationship"),
    ]
    for i, (key, title, color, cols, widths, entity) in enumerate(panels):
        x = M + i * 459
        r = titled_panel(pb, f"gp-{key}-p", x, row2_y, 447, row2_h, title, color)
        pb.table(
            f"gp-{key}-table",
            *r,
            cols,
            widths,
            sort=("col", entity, L["SortOrder"], "Ascending"),
            font_size=7.5,
            header_size=7.5,
            wrap=True,
        )

    row3_y, row3_h = 536, 496
    r = titled_panel(pb, "gp-toplaw-p", M, row3_y, 540, row3_h, "熱門法規（Top 12）", VIOLET, "依引用次數")
    pb.table(
        "gp-toplaw-table",
        *r,
        [
            ch("GraphTopLaw", "LawName", "法規名稱"),
            ch("GraphTopLaw", "Cites", "引用次數"),
            ch("GraphTopLaw", "Articles", "條文數"),
            ch("GraphTopLaw", "Judgments", "判決數"),
            ch("GraphTopLaw", "AvgCitesPerJudgment", "每判決平均"),
        ],
        [188, 76, 70, 86, 88],
        sort=("col", "GraphTopLaw", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "gp-toparticle-p", 600, row3_y, 540, row3_h, "熱門條文（Top 12）", BLUE, "依引用次數")
    pb.table(
        "gp-toparticle-table",
        *r,
        [
            ch("GraphTopArticle", "LawName", "法規名稱"),
            ch("GraphTopArticle", "ArticleName", "條文名稱"),
            ch("GraphTopArticle", "Cites", "引用次數"),
            ch("GraphTopArticle", "Judgments", "判決數"),
        ],
        [146, 110, 126, 126],
        sort=("col", "GraphTopArticle", L["SortOrder"], "Ascending"),
        font_size=8.5,
        header_size=8,
    )
    r = titled_panel(pb, "gp-lawsize-p", 1152, row3_y, 720, 330, "法規條文規模（Top 12）", TEAL)
    pb.bar_chart(
        "gp-lawsize-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "GraphLawSize",
        L["LawName"],
        "GraphLawSize",
        "法規條文規模合計",
        TEAL,
        desc=True,
        category_font_size=8,
        label_size=7.5,
    )
    r = titled_panel(pb, "gp-profile-p", 1152, 878, 720, 154, "圖譜環境", AMBER, "2 環境")
    pb.table(
        "gp-profile-table",
        *r,
        [
            ch("GraphProfile", "ProfileName", "環境名稱"),
            ch("GraphProfile", "Purpose", "用途"),
            ch("GraphProfile", "SizeText", "規模"),
            ch("GraphProfile", "NodeName", "容器名稱"),
            ch("GraphProfile", "StatusLabel", "狀態"),
            ch("GraphProfile", "BoltUrl", "Bolt 網址"),
        ],
        [116, 170, 104, 122, 56, 120],
        sort=("col", "GraphProfile", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    return pb


def page_platform():
    pb = PageBuilder(page_id("platform"), "12 平台架構與資料模型")
    accent = BLUE
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D11",
        "12 平台架構與資料模型",
        "從平台架構節點、API 端點與群組、技術棧到語意模型資料表，完整盤點系統介面與資料模型。",
        12,
    )
    freshness_strip(pb, "D11")
    kpi_row(
        pb,
        [
            ("api-total", "API端點總數", "跨 38 個 API 群組", "ApiEndpoint", "API端點總數", BLUE),
            ("api-groups", "API群組數", f"Top 群組 {ROWS['ApiGroupTop'][0]['GroupLabel']} {ROWS['ApiGroupTop'][0]['CountValue']} 端點", "ApiGroup", "API群組數", VIOLET),
            ("api-get", "API唯讀端點數", "GET 方法", "ApiEndpoint", "API唯讀端點數", TEAL),
            ("api-write", "API寫入端點數", "POST／PUT／PATCH／DELETE", "ApiEndpoint", "API寫入端點數", CORAL),
            ("arch-nodes", "架構節點數", "6 層平台架構", "ArchitectureNode", "架構節點數", AMBER),
            ("model-tables", "模型資料表數", f"共 {fint(total_rows())} 列快照", "ModelTableInfo", "模型資料表數", BLUE),
        ],
    )

    r = titled_panel(pb, "pf-plat-arch-p", M, 314, 600, 330, "平台架構節點", BLUE, "16 節點")
    pb.table(
        "pf-plat-arch-table",
        *r,
        [
            ch("ArchitectureNode", "LayerLabel", "平台層"),
            ch("ArchitectureNode", "NodeLabel", "節點名稱"),
            ch("ArchitectureNode", "Service", "服務"),
            ch("ArchitectureNode", "Detail", "明細"),
        ],
        [104, 148, 92, 224],
        sort=("col", "ArchitectureNode", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "pf-plat-tech-p", M, 656, 600, 376, "技術棧", TEAL, "9 項技術")
    pb.table(
        "pf-plat-tech-table",
        *r,
        [
            ch("TechStack", "TechId", "代碼"),
            ch("TechStack", "Layer", "平台層"),
            ch("TechStack", "Technology", "技術名稱"),
            ch("TechStack", "Purpose", "用途"),
        ],
        [50, 74, 112, 332],
        sort=("col", "TechStack", L["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
        wrap=True,
    )
    r = titled_panel(pb, "pf-plat-grouptop-p", 660, 314, 560, 330, "API 群組端點數（Top 13）", VIOLET)
    pb.bar_chart(
        "pf-plat-grouptop-chart",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "ApiGroupTop",
        L["GroupLabel"],
        "ApiGroupTop",
        "API群組Top端點合計",
        VIOLET,
        desc=True,
        category_font_size=7.5,
        label_size=7,
    )
    r = titled_panel(pb, "pf-plat-group-p", 660, 656, 560, 376, "API 群組清單", BLUE, "38 群組")
    pb.table(
        "pf-plat-group-table",
        *r,
        [
            ch("ApiGroup", "GroupKey", "群組代碼"),
            ch("ApiGroup", "GroupLabel", "群組名稱"),
            ch("ApiGroup", "CountValue", "端點數"),
            ch("ApiGroup", "GetCount", "唯讀"),
            ch("ApiGroup", "PostCount", "POST 端點"),
            ch("ApiGroup", "WriteCount", "寫入"),
        ],
        [126, 116, 66, 58, 82, 80],
        sort=("col", "ApiGroup", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )

    r = titled_panel(pb, "pf-plat-api-p", 1232, 314, 640, 450, "API 端點清單", TEAL, "171 端點")
    pb.table(
        "pf-plat-api-table",
        *r,
        [
            ch("ApiEndpoint", "Method", "方法"),
            ch("ApiEndpoint", "Path", "端點路徑"),
            ch("ApiEndpoint", "GroupLabel", "群組"),
            ch("ApiEndpoint", "Label", "端點名稱"),
        ],
        [46, 274, 98, 190],
        sort=("col", "ApiEndpoint", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    r = titled_panel(pb, "pf-plat-model-p", 1232, 776, 640, 256, "語意模型資料表", VIOLET, f"{len(ROWS)} 表 · {total_rows():,} 列")
    pb.table(
        "pf-plat-model-table",
        *r,
        [
            ch("ModelTableInfo", "TableName", "資料表名稱"),
            ch("ModelTableInfo", "RowCount", "列數"),
            ch("ModelTableInfo", "Category", "類別"),
            ch("ModelTableInfo", "Purpose", "用途"),
        ],
        [120, 62, 78, 348],
        sort=("col", "ModelTableInfo", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    return pb


def page_site():
    pb = PageBuilder(page_id("site"), "13 網站部署與安全治理")
    accent = CORAL
    st = one("AdminState")
    partial = sum(1 for r in ROWS["TestRun"] if r["StatusLabel"] == "部分成功")
    header(
        pb,
        accent,
        "JUDGMENT 監控 · D12",
        "13 網站部署與安全治理",
        "檢視網站部署狀態、展示模式、管理稽核、安全事件、系統測試與快照更新指引。",
        13,
    )
    freshness_strip(pb, "D12")
    kpi_row(
        pb,
        [
            ("site-http", "站台HTTP狀態", f"{st['SiteUrl']} · {st['SiteStatusLabel']}", "AdminState", "站台HTTP狀態", GREEN),
            ("site-upd", "站台可更新值", f"遠端 {st['SiteRemoteGitCommit']}／本機 {st['SiteLocalCommit']}", "AdminState", "站台可更新值", AMBER),
            ("demo", "展示模式有效旗標", f"{st['DemoEffectiveFlag']}（{st['DemoReason']}）", "AdminState", "展示模式有效旗標", CORAL),
            ("sec", "安全事件總數", f"保留 {st['RetentionDays']} 天稽核", "AdminState", "安全事件總數", RED),
            ("audit", "安全稽核總數", f"最新 {st['LatestAuditAt']}", "SecurityAuditEvent", "安全稽核總數", BLUE),
            ("tests", "系統測試回合數", f"成功 4 · 部分成功 {partial}", "TestRun", "系統測試回合數", VIOLET),
        ],
    )

    r = titled_panel(pb, "st-metric-p", M, 314, 560, 300, "管理指標摘要", CORAL, "16 指標")
    pb.table(
        "st-metric-table",
        *r,
        [
            ch("AdminMetric", "Section", "區段"),
            ch("AdminMetric", "MetricLabel", "指標"),
            ch("AdminMetric", "ValueText", "數值"),
            ch("AdminMetric", "Detail", "明細"),
        ],
        [74, 96, 136, 222],
        sort=("col", "AdminMetric", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    r = titled_panel(pb, "st-adminsit-p", 620, 314, 580, 300, "展示模式管理稽核", BLUE, "10 筆")
    pb.table(
        "st-adminsit-table",
        *r,
        [
            ch("AdminAuditEvent", "AuditId", "編號"),
            ch("AdminAuditEvent", "CreatedAt", "建立時間"),
            ch("AdminAuditEvent", "ActionLabel", "動作"),
            ch("AdminAuditEvent", "Actor", "操作者"),
            ch("AdminAuditEvent", "AfterExpires", "變更後到期"),
            ch("AdminAuditEvent", "VersionAfter", "版本"),
        ],
        [52, 134, 54, 146, 118, 44],
        sort=("col", "AdminAuditEvent", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    r = titled_panel(pb, "st-testrun-p", 1212, 314, 660, 300, "系統測試回合", VIOLET, "10 回合")
    pb.table(
        "st-testrun-table",
        *r,
        [
            ch("TestRun", "RunNo", "回合"),
            ch("TestRun", "StatusLabel", "狀態"),
            ch("TestRun", "StartedAt", "開始時間"),
            ch("TestRun", "DurationSec", "耗時(s)"),
            ch("TestRun", "TotalSteps", "總步驟"),
            ch("TestRun", "CompletedSteps", "完成"),
            ch("TestRun", "FailedSteps", "失敗"),
            ch("TestRun", "PrimaryModel", "主要模型"),
            ch("TestRun", "FailedStages", "失敗階段"),
        ],
        [50, 64, 122, 54, 54, 44, 44, 82, 114],
        sort=("col", "TestRun", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )

    r = titled_panel(pb, "st-security-p", M, 626, 940, 406, "安全稽核事件", RED, "20 筆 · 共 100 筆")
    pb.table(
        "st-security-table",
        *r,
        [
            ch("SecurityAuditEvent", "AuditId", "編號"),
            ch("SecurityAuditEvent", "CreatedAt", "建立時間"),
            ch("SecurityAuditEvent", "EventType", "事件類型"),
            ch("SecurityAuditEvent", "OutcomeLabel", "結果"),
            ch("SecurityAuditEvent", "Actor", "操作者"),
            ch("SecurityAuditEvent", "Method", "方法"),
            ch("SecurityAuditEvent", "Path", "路徑"),
            ch("SecurityAuditEvent", "ClientIpHash", "IP 雜湊"),
        ],
        [56, 136, 140, 60, 90, 50, 266, 110],
        sort=("col", "SecurityAuditEvent", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
    )
    r = titled_panel(pb, "st-guide-p", 1000, 626, 872, 406, "快照更新指引", TEAL, "7 步驟")
    pb.table(
        "st-guide-table",
        *r,
        [
            ch("RefreshGuide", "StepNo", "步驟"),
            ch("RefreshGuide", "StepTitle", "步驟名稱"),
            ch("RefreshGuide", "WhereLabel", "位置"),
            ch("RefreshGuide", "Detail", "說明"),
        ],
        [44, 118, 80, 598],
        sort=("col", "RefreshGuide", L["SortOrder"], "Ascending"),
        font_size=7.5,
        header_size=7.5,
        wrap=True,
    )
    return pb


def collect_field_refs(obj, out):
    if isinstance(obj, dict):
        for key in ("Column", "Measure"):
            if key in obj and isinstance(obj[key], dict):
                node = obj[key]
                entity = (
                    node.get("Expression", {})
                    .get("SourceRef", {})
                    .get("Entity")
                )
                prop = node.get("Property")
                if entity is not None and prop is not None:
                    out.add((key.lower(), entity, prop))
        for v in obj.values():
            collect_field_refs(v, out)
    elif isinstance(obj, list):
        for v in obj:
            collect_field_refs(v, out)


def validate_report(pages):
    cols = {t: {L[c] for c in rs[0]} for t, rs in ROWS.items()}
    meas = {t: {name for name, _e, _f in specs} for t, specs in MEASURES.items()}
    all_meas = [(t, n) for t, ns in meas.items() for n in ns]
    if len({n for _, n in all_meas}) != len(all_meas):
        raise SystemExit("measure names are not globally unique")
    used_tables = set()
    errors = []
    for pb in pages:
        content_rects = []
        for item in pb.visuals:
            v = item["visual"]
            name = item["name"]
            pos = item["position"]
            x, y, w, h = pos["x"], pos["y"], pos["width"], pos["height"]
            if x < 0 or y < 0 or x + w > W or y + h > H:
                errors.append((pb.display_name, name, "out of bounds", (x, y, w, h)))
            refs = set()
            collect_field_refs(v, refs)
            for kind, entity, prop in refs:
                if entity not in ROWS:
                    errors.append((pb.display_name, name, "unknown entity", entity))
                    continue
                used_tables.add(entity)
                if kind == "column" and prop not in cols[entity]:
                    errors.append((pb.display_name, name, "unknown column", entity, prop))
                if kind == "measure" and prop not in meas.get(entity, set()):
                    errors.append((pb.display_name, name, "unknown measure", entity, prop))
            # check table headers are Chinese
            if v.get("visualType") == "tableEx":
                for proj in v["query"]["queryState"]["Values"]["projections"]:
                    if proj.get("hidden"):
                        continue
                    display = proj.get("displayName") or proj.get("queryRef", "")
                    if not re.search(r"[\u4e00-\u9fff]", display):
                        errors.append((pb.display_name, name, "non-Chinese table header", display))
                # check table widths sum to visual width
                obj = v.get("objects", {})
                # widths validated at build time if table() checks
            if v.get("visualType") in ("card", "tableEx", "barChart", "donutChart"):
                content_rects.append((name, x, y, w, h))
        # overlap check for content visuals
        for i in range(len(content_rects)):
            n1, x1, y1, w1, h1 = content_rects[i]
            for j in range(i + 1, len(content_rects)):
                n2, x2, y2, w2, h2 = content_rects[j]
                if x1 < x2 + w2 and x2 < x1 + w1 and y1 < y2 + h2 and y2 < y1 + h1:
                    errors.append((pb.display_name, "overlap", n1, n2))
        # unique visual names
        names = [v["name"] for v in pb.visuals]
        if len(set(names)) != len(names):
            errors.append((pb.display_name, "duplicate visual names"))
        # every page has fields
        if not any(
            v["visual"].get("visualType") in ("card", "tableEx", "barChart", "donutChart")
            for v in pb.visuals
        ):
            errors.append((pb.display_name, "no content visuals"))
    missing = sorted(set(ROWS) - used_tables)
    if missing:
        errors.append(("missing tables used in report", missing))
    if errors:
        for e in errors[:50]:
            print("VALIDATION ERROR:", e)
        raise SystemExit(f"report validation failed with {len(errors)} error(s)")
    return len(used_tables)


def build_readme() -> str:
    return f"""# Judgment Power BI 營運監理儀表板

本資料夾是可在 Power BI Desktop 直接開啟的 PBIP 專案：`judgment.pbip`。

## 在 Windows 本機開啟

- 專案路徑：Windows 本機工作目錄的 `judgment.pbip`（例如 `%USERPROFILE%\\projects\\pbi_judgment\\judgment.pbip`）。
- 以 Power BI Desktop 直接開啟本機工作目錄的 `judgment.pbip`；報表資料已內嵌，不需要外部資料來源。
- PBIP 不保存資料快取，首次開啟若顯示「部分資料表資料不完整或沒有資料」，請按功能區「重新整理」或橫幅「立即重新整理」載入內嵌快照（約 1 分鐘）；之後在 Desktop 按重新整理也只會重載同一份內嵌快照，不會取得新資料。
- 報表與語意模型（`judgment.Report`、`judgment.SemanticModel`）必須保持在同一資料夾。
- 若 Power BI Desktop 無法直接開啟 `.pbip`，請到「檔案 › 選項與設定 › 選項 › 預覽功能」啟用「Power BI Project (.pbip) 儲存選項」後重新開啟。
- 語意模型資料以 M 查詢內嵌，開啟不需要外部資料來源、資料庫連線或自訂視覺。

## 報表結構（13 頁 / {len(ROWS)} 張資料表 / {total_rows():,} 列）

每頁上方皆有 12 個資料域的擷取時間與新鮮度列（正常／注意／過期），右側顯示快照時間與「內嵌快照（非即時連線）」標示。

1. `01 營運總覽`：服務／警示／索引／品質／回饋 KPI、最新警示、服務健康、資料域快照狀態與新鮮度／嚴重度甜甜圈。
2. `02 服務健康與警示`（D01）：服務健康清單、警示嚴重度、警示清單與 12 階段狀態流程。
3. `03 資料資產與索引`（D03）：判決與法規索引版本、法規關鍵指標、Qdrant 集合與索引建置回合。
4. `04 資料管線與下載更新`（D02）：狀態流程、資料檢查、下載更新來源、分支狀態、工作流程、索引階段與近期執行。
5. `05 資料品質`（D04）：品質檢查 14 項、品質概況與法院／法規／標題／年度分布（依 D04 新鮮度標示快取狀態）。
6. `06 版本治理`（D05）：快照與變更事件 KPI、變更類型、月份變更量、治理指標、月份差異快照與近期變更事件。
7. `07 RAG 品質與回饋`（D06）：回饋與不滿意率 KPI、回饋原因、治理指標、候選風險分布、摘要與 20 筆審查候選。
8. `08 題庫與評測`（D07）：題庫狀態／標籤分布、測試套件與基準摘要、6 回合測試、階段耗時與 23 項留存覆蓋缺口。
9. `09 效能與模型服務`（D08）：效能 KPI、端點呼叫、流程段耗時、模型端點狀態、Llama 主機、效能摘要與近期 25 筆紀錄。
10. `10 系統健康與資源`（D09）：主機 CPU／記憶體／磁碟 KPI、系統指標與摘要、Docker 容器、PostgreSQL 資料表與儲存卷。
11. `11 知識圖譜與本體`（D10）：圖譜 KPI、節點標籤／關係、本體類別／關係、熱門法規／條文、法規條文規模與圖譜環境。
12. `12 平台架構與資料模型`（D11）：API 與架構 KPI、架構節點、技術棧、API 群組 Top 13、群組清單、171 個端點與 71 張模型資料表。
13. `13 網站部署與安全治理`（D12）：網站與安全 KPI、管理指標與稽核、系統測試、20 筆安全稽核事件與 7 步驟快照更新指引。

## 快照與更新流程

報表資料全部來自 `build/powerbi/snapshot.json`（{len(ROWS)} 張資料表、{total_rows():,} 列），由 repo 腳本產生並內嵌至語意模型 M 查詢；`powerbi/skeleton/` 只保存 PBIP 骨架（主題與報表／模型進入點設定），每次重建都從骨架重新產生完整 PBIP：

1. 在 repo 根目錄 `.env` 設定 `JUDGMENT_ADMIN_TOKEN`、`POSTGRES_PASSWORD`、`QDRANT_API_KEY` 等環境變數；腳本只讀 `.env`，不把權杖或密碼寫入報表。
2. 執行 `python scripts/powerbi_snapshot.py`（或 `uv run python scripts/powerbi_snapshot.py`）擷取即時監控資料，輸出 `build/powerbi/snapshot.json`；若 `/api/quality` 逾時會沿用快取並由 D04 新鮮度標示過期。
3. 執行 `python scripts/powerbi_build.py --snapshot build/powerbi/snapshot.json --out build/powerbi/pbip`（預設讀取 `powerbi/skeleton`）從骨架重新產生 TMDL 語意模型與 13 頁 PBIR 報表（不使用外部資料來源）。
4. 在 Windows 執行 `pwsh -File scripts\\refresh_from_mbp.ps1`：以金鑰 SSH 到 MBP 擷取 `snapshot.json`、`powerbi/skeleton` 與建置腳本，在本機重建並更新工作目錄的 `judgment.pbip`；更新前請先關閉 Power BI Desktop。若排程執行時 Power BI Desktop 正在執行，腳本會自動略過且不覆寫開啟中的 PBIP，關閉後下一小時再自動更新。

`RefreshGuide` 資料表（第 13 頁）亦內嵌相同步驟；Power BI Desktop 內的「重新整理」只會重載目前 PBIP 的內嵌快照，不會連線外部資料庫或取得新資料。要更新資料請重新執行 `refresh_from_mbp.ps1` 重建 PBIP 後重新開啟。

## 資料域與新鮮度

- 12 個資料域：D01 服務健康與警示、D02 資料管線與下載更新、D03 資料資產與索引、D04 資料品質、D05 版本治理、D06 RAG 品質與回饋、D07 題庫與評測、D08 效能與模型服務、D09 系統健康與資源、D10 知識圖譜與本體、D11 平台架構與資料模型、D12 網站部署與安全治理。
- 新鮮度門檻：正常 ≤ 2 小時、注意 ≤ 24 小時、待更新 ≤ 168 小時、過期 > 168 小時。
- 語意模型含 {len(ROWS)} 張獨立內嵌資料表、無關聯、{total_measures()} 個全域唯一 DAX 量值；所有資料行與量值顯示名稱均為繁體中文，來源欄位以 TMDL `sourceColumn` 對應。
"""


def ensure_skeleton_schemas(pbip: Path) -> None:
    """Restore PBIP entry-file $schema URLs if a skeleton lost them."""
    schemas = {
        pbip / "judgment.pbip": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
        pbip / "judgment.Report" / "definition.pbir": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
        pbip / "judgment.SemanticModel" / "definition.pbism": "https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json",
    }
    for path, schema in schemas.items():
        if not path.exists():
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("$schema") != schema:
            ordered = {"$schema": schema}
            ordered.update({k: v for k, v in data.items() if k != "$schema"})
            path.write_text(
                json.dumps(ordered, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )


def seed_from_skeleton(skeleton: Path, pbip: Path) -> None:
    """Copy the static PBIP skeleton into the output folder before rebuilding."""
    required = (
        "judgment.pbip",
        "judgment.Report/definition/report.json",
        "judgment.Report/definition.pbir",
        "judgment.SemanticModel/definition.pbism",
    )
    missing = [rel for rel in required if not (skeleton / rel).is_file()]
    if missing:
        raise SystemExit(
            f"PBIP skeleton not found or incomplete at {skeleton}: missing "
            f"{', '.join(missing)}. Pass --skeleton <skeleton folder> "
            "(default: powerbi/skeleton in the repo)."
        )
    skel_res = skeleton.resolve()
    out_res = pbip.resolve()
    if out_res == skel_res or skel_res in out_res.parents:
        raise SystemExit("--out must not be the skeleton folder or inside it.")
    pbip.mkdir(parents=True, exist_ok=True)
    shutil.copytree(
        skeleton,
        pbip,
        dirs_exist_ok=True,
        ignore=shutil.ignore_patterns(".pbi", "__pycache__"),
    )


def main():
    global PBIP, ROWS, SNAP
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot", default=str(DEFAULT_SNAPSHOT))
    parser.add_argument("--skeleton", default=str(DEFAULT_SKELETON))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    snapshot = json.loads(Path(args.snapshot).read_text(encoding="utf-8"))
    ROWS = snapshot["rows"]
    SNAP = snapshot
    validate_snapshot(ROWS)

    PBIP = Path(args.out)
    seed_from_skeleton(Path(args.skeleton), PBIP)
    print("Skeleton:", Path(args.skeleton))
    ensure_skeleton_schemas(PBIP)
    write_tmdl_tables(ROWS)
    write_diagram(ROWS)

    pages = [
        page_overview(),
        page_service(),
        page_assets(),
        page_pipeline(),
        page_quality(),
        page_version(),
        page_feedback(),
        page_benchmark(),
        page_performance(),
        page_system(),
        page_graph(),
        page_platform(),
        page_site(),
    ]
    pages_dir = PBIP / "judgment.Report" / "definition" / "pages"
    if pages_dir.exists():
        shutil.rmtree(pages_dir)
    pages_dir.mkdir(parents=True)
    for pb in pages:
        pb.write()

    pages_meta = {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json",
        "pageOrder": [pb.page_id for pb in pages],
        "activePageName": pages[0].page_id,
    }
    (pages_dir / "pages.json").write_text(
        json.dumps(pages_meta, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    used = validate_report(pages)
    (PBIP / "README.md").write_text(build_readme(), encoding="utf-8")
    print("Generated pages:", [pb.display_name for pb in pages])
    print("Pages:", len(pages), "Tables:", len(ROWS), "Rows:", sum(len(v) for v in ROWS.values()))
    print("Tables referenced in report:", used)
    print("Visuals:", sum(len(pb.visuals) for pb in pages))


if __name__ == "__main__":
    main()
