import AppKit
import SwiftUI

struct WebStatus: Decodable {
    let installed: Bool
    let loaded: Bool
    let state: String
    let phase: String?
    let mode: String?
    let port: Int?
    let pid: Int?
    let uptime: String?
    let uptimeSeconds: Int?
    let healthy: Bool
    let healthDetail: String?
    let loginEnabled: Bool?
    let lastExitCode: Int?
    let runs: Int?
}

struct DependencyStatus: Decodable {
    let status: String
    let healthy: Bool?
    let detail: String?
    let port: Int?
}

struct StatusPayload: Decodable {
    let schemaVersion: String?
    let overall: String
    let checkedAt: String?
    let web: WebStatus
    let docker: DependencyStatus
    let postgres: DependencyStatus
    let qdrant: DependencyStatus
    let reranker: DependencyStatus
    let powerAgent: DependencyStatus
    let logFile: String?
    let lastError: String?
}

enum ControlError: LocalizedError {
    case message(String)
    case timeout

    var errorDescription: String? {
        switch self {
        case .message(let text):
            return text
        case .timeout:
            return "judgmentctl timed out"
        }
    }
}

@MainActor
final class StatusModel: ObservableObject {
    @Published var status: StatusPayload?
    @Published var errorMessage: String?
    @Published var isRefreshing = false
    @Published var isRestarting = false
    @Published var isCopyingDiagnostics = false
    @Published var actionMessage: String?
    @Published var lastUpdated: Date?
    @Published var logsText: String?
    @Published var logsError: String?
    @Published var showLogs = false
    @Published var isLoadingLogs = false
    @Published var launchAtLogin = true
    @Published var isChangingLaunchAtLogin = false
    @Published var webLoginAtLogin = true
    @Published var isChangingWebLogin = false

    private let repoPath: String
    private let pythonPath = "/usr/bin/python3"

    init() {
        let configured = ProcessInfo.processInfo.environment["JUDGMENT_REPO_DIR"] ?? ""
        if configured.isEmpty {
            repoPath = FileManager.default.homeDirectoryForCurrentUser
                .appendingPathComponent("projects/judgment").path
        } else {
            repoPath = configured
        }
        // One initial snapshot for the menu bar icon.  The full status is
        // refreshed when the menu opens (ContentView.task) and after actions,
        // instead of polling Docker every 15 seconds in the background.
        Task { [weak self] in
            await self?.refresh()
            await self?.refreshLaunchAtLogin()
        }
    }

    static let appIcon: NSImage? = {
        let bundle = Bundle.main
        let url = bundle.url(forResource: "menubar", withExtension: "svg")
            ?? bundle.url(forResource: "favicon", withExtension: "svg")
        guard let url, let image = NSImage(contentsOf: url) else {
            return nil
        }
        image.size = NSSize(width: 18, height: 18)
        image.isTemplate = false
        return image
    }()

    var overallColor: Color {
        switch status?.overall {
        case "ok":
            return .green
        case "starting":
            return .orange
        case "degraded":
            return .yellow
        case "down":
            return .red
        default:
            return .secondary
        }
    }

    var overallLabel: String {
        status?.overall.uppercased() ?? "UNKNOWN"
    }

    func refresh() async {
        guard !isRefreshing else { return }
        isRefreshing = true
        defer { isRefreshing = false }
        do {
            let data = try await runCLI(["status", "--json"], timeout: 10)
            let decoder = JSONDecoder()
            decoder.keyDecodingStrategy = .convertFromSnakeCase
            let decoded = try decoder.decode(StatusPayload.self, from: data)
            status = decoded
            webLoginAtLogin = decoded.web.loginEnabled ?? true
            errorMessage = nil
            lastUpdated = Date()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func restart() async {
        guard !isRestarting else { return }
        isRestarting = true
        actionMessage = nil
        defer { isRestarting = false }
        do {
            let data = try await runCLI(
                ["restart", "web", "--json", "--wait"], timeout: 240
            )
            let object = try? JSONSerialization.jsonObject(with: data)
            let payload = object as? [String: Any]
            if let healthy = payload?["healthy"] as? Bool, healthy {
                actionMessage = "Web restarted."
            } else {
                actionMessage = "Web restart requested."
            }
            await refresh()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func loadLogs() async throws -> String {
        let data = try await runCLI(
            ["logs", "--service", "web", "--tail", "200"], timeout: 10
        )
        return String(data: data, encoding: .utf8) ?? ""
    }

    func openLogs() async {
        guard !isLoadingLogs else { return }
        isLoadingLogs = true
        defer { isLoadingLogs = false }
        do {
            logsText = try await loadLogs()
            logsError = nil
            showLogs = true
        } catch {
            logsText = nil
            logsError = error.localizedDescription
            showLogs = true
        }
    }

    func copyDiagnostics() async {
        guard !isCopyingDiagnostics else { return }
        isCopyingDiagnostics = true
        actionMessage = nil
        defer { isCopyingDiagnostics = false }
        do {
            let data = try await runCLI(
                ["diagnostics", "--json"], timeout: 15
            )
            let text = String(data: data, encoding: .utf8) ?? ""
            NSPasteboard.general.clearContents()
            NSPasteboard.general.setString(text, forType: .string)
            actionMessage = "Diagnostics copied."
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func openConsole() {
        let port = status?.web.port ?? 9200
        guard let url = URL(string: "http://127.0.0.1:\(port)/") else {
            return
        }
        NSWorkspace.shared.open(url)
    }

    func refreshLaunchAtLogin() async {
        do {
            let data = try await runProcess(
                executable: "/bin/launchctl",
                arguments: ["print-disabled", "gui/\(getuid())"],
                timeout: 5,
                toolName: "launchctl"
            )
            let text = String(data: data, encoding: .utf8) ?? ""
            launchAtLogin = text.range(
                of: "\"com.judgment.menubar\"\\s*=>\\s*disabled",
                options: .regularExpression
            ) == nil
        } catch {
            launchAtLogin = true
        }
    }

    func setLaunchAtLogin(_ enabled: Bool) async {
        guard !isChangingLaunchAtLogin else { return }
        isChangingLaunchAtLogin = true
        actionMessage = nil
        defer { isChangingLaunchAtLogin = false }
        do {
            _ = try await runProcess(
                executable: "/bin/launchctl",
                arguments: [
                    enabled ? "enable" : "disable",
                    "gui/\(getuid())/com.judgment.menubar",
                ],
                timeout: 5,
                toolName: "launchctl"
            )
            launchAtLogin = enabled
            actionMessage = enabled
                ? "Launch at login enabled."
                : "Launch at login disabled."
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func setWebLoginAtLogin(_ enabled: Bool) async {
        guard !isChangingWebLogin else { return }
        isChangingWebLogin = true
        actionMessage = nil
        defer { isChangingWebLogin = false }
        do {
            _ = try await runCLI(
                ["login", "web", enabled ? "on" : "off", "--json"],
                timeout: 10
            )
            webLoginAtLogin = enabled
            actionMessage = enabled
                ? "Web will start at login."
                : "Web will not start at login."
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    private func runCLI(_ arguments: [String], timeout: TimeInterval) async throws -> Data {
        let repoPath = self.repoPath
        var environment = ProcessInfo.processInfo.environment
        environment["JUDGMENT_REPO_DIR"] = repoPath
        environment["PATH"] = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
        return try await runProcess(
            executable: pythonPath,
            arguments: ["\(repoPath)/scripts/judgmentctl.py"] + arguments,
            timeout: timeout,
            environment: environment,
            toolName: "judgmentctl"
        )
    }

    private func runProcess(
        executable: String,
        arguments: [String],
        timeout: TimeInterval,
        environment: [String: String]? = nil,
        toolName: String
    ) async throws -> Data {
        try await withCheckedThrowingContinuation { continuation in
            DispatchQueue.global(qos: .utility).async {
                let process = Process()
                process.executableURL = URL(fileURLWithPath: executable)
                process.arguments = arguments
                if let environment {
                    process.environment = environment
                }

                let stdout = Pipe()
                let stderr = Pipe()
                process.standardOutput = stdout
                process.standardError = stderr

                do {
                    try process.run()
                } catch {
                    continuation.resume(throwing: error)
                    return
                }

                let deadline = Date().addingTimeInterval(timeout)
                while process.isRunning && Date() < deadline {
                    Thread.sleep(forTimeInterval: 0.1)
                }
                if process.isRunning {
                    process.terminate()
                    process.waitUntilExit()
                    continuation.resume(throwing: ControlError.timeout)
                    return
                }

                let output = stdout.fileHandleForReading.readDataToEndOfFile()
                let errorOutput = stderr.fileHandleForReading.readDataToEndOfFile()
                if process.terminationStatus != 0 {
                    let message = String(data: errorOutput, encoding: .utf8)?
                        .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
                    continuation.resume(
                        throwing: ControlError.message(
                            message.isEmpty
                                ? "\(toolName) exited \(process.terminationStatus)"
                                : message
                        )
                    )
                    return
                }
                continuation.resume(returning: output)
            }
        }
    }
}

struct StatusRow: View {
    let title: String
    let value: String
    let healthy: Bool
    var port: Int? = nil
    var warning: Bool = false

    var body: some View {
        HStack(spacing: 8) {
            Circle()
                .fill(healthy ? Color.green : warning ? Color.orange : Color.red)
                .frame(width: 7, height: 7)
            Text(title)
                .font(.system(size: 12, weight: .medium))
                .frame(width: 82, alignment: .leading)
            Text(value)
                .font(.system(size: 12))
                .foregroundStyle(.secondary)
                .lineLimit(1)
            Spacer(minLength: 0)
            if let port {
                Text(":\(port)")
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundStyle(.tertiary)
                    .monospacedDigit()
            }
        }
    }
}

struct ContentView: View {
    @ObservedObject var model: StatusModel

    private func webText(_ web: WebStatus) -> String {
        var parts = [web.phase ?? web.state]
        if let pid = web.pid {
            parts.append("pid \(pid)")
        }
        if let uptime = web.uptime {
            parts.append("up \(uptime)")
        }
        return parts.joined(separator: " · ")
    }

    private func rerankerText(_ reranker: DependencyStatus) -> String {
        var text = reranker.status
        if let detail = reranker.detail, !detail.isEmpty {
            text += " (\(detail))"
        }
        return text
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Circle()
                    .fill(model.overallColor)
                    .frame(width: 9, height: 9)
                Text("Judgment")
                    .font(.headline)
                Spacer()
                Text(model.overallLabel)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }

            Divider()

            if let status = model.status {
                StatusRow(
                    title: "Web",
                    value: webText(status.web),
                    healthy: status.web.healthy,
                    port: status.web.port,
                    warning: status.web.phase == "starting"
                )
                StatusRow(
                    title: "PostgreSQL",
                    value: status.postgres.status,
                    healthy: status.postgres.healthy == true,
                    port: status.postgres.port
                )
                StatusRow(
                    title: "Qdrant",
                    value: status.qdrant.status,
                    healthy: status.qdrant.healthy == true,
                    port: status.qdrant.port
                )
                StatusRow(
                    title: "Reranker",
                    value: rerankerText(status.reranker),
                    healthy: status.reranker.status != "down",
                    port: status.reranker.port
                )
                StatusRow(
                    title: "Power API",
                    value: status.powerAgent.status,
                    healthy: status.powerAgent.healthy == true
                        || status.powerAgent.status == "disabled",
                    port: status.powerAgent.port
                )
                StatusRow(
                    title: "Docker",
                    value: status.docker.status,
                    healthy: status.docker.healthy == true
                )
                if let error = status.lastError {
                    Text(error)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                }
            } else if let error = model.errorMessage {
                Text(error)
                    .font(.caption)
                    .foregroundStyle(.red)
                    .lineLimit(3)
            } else {
                HStack(spacing: 6) {
                    ProgressView().controlSize(.small)
                    Text("Loading…").font(.caption).foregroundStyle(.secondary)
                }
            }

            if let error = model.errorMessage, model.status != nil {
                Text(error)
                    .font(.caption2)
                    .foregroundStyle(.red)
                    .lineLimit(2)
            }

            Divider()

            HStack(spacing: 10) {
                Button("Open Console") {
                    model.openConsole()
                }
                Button(model.isRestarting ? "Restarting…" : "Restart Web") {
                    Task { await model.restart() }
                }
                .disabled(model.isRestarting)
            }

            HStack(spacing: 10) {
                Button(model.isLoadingLogs ? "Loading…" : "View Logs") {
                    Task { await model.openLogs() }
                }
                .disabled(model.isLoadingLogs)
                Button(model.isCopyingDiagnostics ? "Copying…" : "Copy Diagnostics") {
                    Task { await model.copyDiagnostics() }
                }
                .disabled(model.isCopyingDiagnostics)
            }

            if let message = model.actionMessage {
                Text(message)
                    .font(.caption2)
                    .foregroundStyle(.green)
            }

            HStack {
                Button("Refresh") {
                    Task { await model.refresh() }
                }
                .disabled(model.isRefreshing)
                Spacer()
                if let updated = model.lastUpdated {
                    Text("Checked \(updated.formatted(date: .omitted, time: .standard))")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
            }

            Toggle(
                "Launch at login",
                isOn: Binding(
                    get: { model.launchAtLogin },
                    set: { enabled in
                        Task { await model.setLaunchAtLogin(enabled) }
                    }
                )
            )
            .toggleStyle(.checkbox)
            .disabled(model.isChangingLaunchAtLogin)

            Toggle(
                "Start Web at login",
                isOn: Binding(
                    get: { model.webLoginAtLogin },
                    set: { enabled in
                        Task { await model.setWebLoginAtLogin(enabled) }
                    }
                )
            )
            .toggleStyle(.checkbox)
            .disabled(model.isChangingWebLogin)

            Divider()

            Button("Quit") {
                NSApplication.shared.terminate(nil)
            }
        }
        .padding(12)
        .frame(width: 360)
        .sheet(isPresented: $model.showLogs) {
            LogSheet(text: model.logsText, error: model.logsError)
        }
        .onAppear {
            // MenuBarExtra creates the content when the menu opens; refresh
            // on every appearance so the popover is current without a timer.
            Task { await model.refresh() }
        }
    }
}

struct LogSheet: View {
    let text: String?
    let error: String?
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Web log")
                    .font(.headline)
                Spacer()
                Button("Copy") {
                    NSPasteboard.general.clearContents()
                    NSPasteboard.general.setString(text ?? "", forType: .string)
                }
                Button("Close") {
                    dismiss()
                }
            }
            if let error {
                Text(error)
                    .font(.caption)
                    .foregroundStyle(.red)
            }
            ScrollView {
                Text(text ?? "No log lines.")
                    .font(.system(.caption, design: .monospaced))
                    .textSelection(.enabled)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .frame(minWidth: 720, minHeight: 420)
        }
        .padding(12)
    }
}

@main
@MainActor
struct JudgmentMenuBarApp: App {
    @StateObject private var model = StatusModel()

    var body: some Scene {
        MenuBarExtra {
            ContentView(model: model)
        } label: {
            ZStack(alignment: .bottomTrailing) {
                if let icon = StatusModel.appIcon {
                    Image(nsImage: icon)
                        .resizable()
                        .interpolation(.high)
                        .frame(width: 18, height: 18)
                } else {
                    Image(systemName: "circle.fill")
                        .renderingMode(.original)
                        .foregroundStyle(model.overallColor)
                }
                if model.status?.overall != "ok" {
                    Circle()
                        .fill(model.overallColor)
                        .frame(width: 5.5, height: 5.5)
                        .overlay(
                            Circle().stroke(
                                Color(nsColor: .windowBackgroundColor),
                                lineWidth: 1
                            )
                        )
                        .offset(x: 1, y: 1)
                }
            }
            .accessibilityLabel("Judgment \(model.overallLabel)")
        }
        .menuBarExtraStyle(.window)
    }
}
