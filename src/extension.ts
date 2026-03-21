import * as vscode from "vscode";
import * as cp from "child_process";
import * as path from "path";
import * as fs from "fs";

let enabled = true;
let volume = 1;
let lastPlayed: Record<string, number> = {};
const DEBOUNCE_MS = 1200;

function shouldPlay(key: string): boolean {
  const now = Date.now();
  if (!lastPlayed[key] || now - lastPlayed[key] > DEBOUNCE_MS) {
    lastPlayed[key] = now;
    return true;
  }
  return false;
}

/**
 * Cross-platform sound playback using native OS tools.
 * - Windows: PowerShell MediaPlayer
 * - macOS:   afplay
 * - Linux:   paplay / aplay
 */
function playSound(file: string, key: string): void {
  if (!enabled || !shouldPlay(key)) return;

  if (!fs.existsSync(file)) {
    vscode.window.showWarningMessage(
      `DevSoundFX: Sound file not found: ${file}`,
    );
    return;
  }

  const clampedVolume = Math.min(2, Math.max(0, volume));

  let cmd: string;

  switch (process.platform) {
    case "win32": {
      // PowerShell-native: no external dependency needed
      // Volume in MediaPlayer is 0–1, so we clamp to that range
      const psVolume = Math.min(1, clampedVolume);
      const escaped = file.replace(/'/g, "''");
      cmd =
        `powershell -NoProfile -NonInteractive -Command "` +
        `Add-Type -AssemblyName presentationCore; ` +
        `$player = New-Object System.Windows.Media.MediaPlayer; ` +
        `$player.Open([System.Uri]::new('${escaped}')); ` +
        `$player.Volume = ${psVolume}; ` +
        `Start-Sleep -Milliseconds 500; ` +
        `$player.Play(); ` +
        `Start-Sleep -Seconds 3; ` +
        `$player.Close()"`;
      break;
    }

    case "darwin":
      // afplay volume: 0–255 (1.0 = normal)
      cmd = `afplay "${file}" -v ${clampedVolume}`;
      break;

    default:
      // Linux: try paplay (PulseAudio), fallback to aplay
      cmd = `paplay "${file}" 2>/dev/null || aplay "${file}" 2>/dev/null`;
      break;
  }

  cp.exec(cmd, (err, _stdout, stderr) => {
    if (err) {
      vscode.window.showErrorMessage(
        `DevSoundFX playback error: ${stderr || err.message}`,
      );
    }
  });
}

export function activate(context: vscode.ExtensionContext) {
  const config = vscode.workspace.getConfiguration("devsoundfx");
  enabled = config.get<boolean>("enabled", true);
  volume = config.get<number>("volume", 1);

  // Helper to resolve bundled sound files
  const sound = (name: string) =>
    path.join(context.extensionPath, "src", "sounds", name);

  // ── Commands ──────────────────────────────────────────────────────────────

  const toggle = vscode.commands.registerCommand("devsoundfx.toggle", () => {
    enabled = !enabled;
    vscode.window.showInformationMessage(
      `DevSoundFX ${enabled ? "ON 🔊" : "OFF 🔇"}`,
    );
  });

  const setVolume = vscode.commands.registerCommand(
    "devsoundfx.setVolume",
    async () => {
      const input = await vscode.window.showInputBox({
        prompt: "Set volume (0.0 – 2.0)",
        value: volume.toString(),
      });
      if (!input) return;
      const v = parseFloat(input);
      if (!isNaN(v) && v >= 0 && v <= 2) {
        volume = v;
        await config.update("volume", v, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(`DevSoundFX volume set to ${v}`);
      } else {
        vscode.window.showWarningMessage(
          "DevSoundFX: Volume must be between 0.0 and 2.0",
        );
      }
    },
  );

  // ── Terminal command detection ─────────────────────────────────────────────
  // onDidStartTerminalShellExecution may not fire in all shells/versions.
  // We also hook onDidWriteTerminalData as a broader fallback.

  // Primary: shell execution API (VS Code 1.93+)
  if (typeof vscode.window.onDidStartTerminalShellExecution === "function") {
    context.subscriptions.push(
      vscode.window.onDidStartTerminalShellExecution((event) => {
        const cmd = event.execution?.commandLine?.value?.toLowerCase() ?? "";
        handleTerminalCommand(cmd, sound);
      }),
    );
  }

  //   // Fallback: watch raw terminal output for typed commands
  //   context.subscriptions.push(
  //     vscode.window.onDidWriteTerminalData((event) => {
  //       const data = event.data.toLowerCase();
  //       handleTerminalCommand(data, sound);
  //     }),
  //   );

  // ── Task process events ───────────────────────────────────────────────────

  context.subscriptions.push(
    vscode.tasks.onDidEndTaskProcess((e) => {
      if (typeof e.exitCode === "number" && e.exitCode !== 0) {
        playSound(sound("boom.mp3"), "error");
      } else {
        playSound(sound("success.mp3"), "success");
      }
    }),
  );

  // ── Config changes ────────────────────────────────────────────────────────

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("devsoundfx")) {
        const newConfig = vscode.workspace.getConfiguration("devsoundfx");
        enabled = newConfig.get<boolean>("enabled", true);
        volume = newConfig.get<number>("volume", 1);
      }
    }),
  );

  context.subscriptions.push(toggle, setVolume);

  console.log("DevSoundFX activated on", process.platform);
}

function handleTerminalCommand(
  cmd: string,
  sound: (name: string) => string,
): void {
  cmd = cmd.toLowerCase();
  // 🚀 Git
  if (cmd.includes("git push")) {
    playSound(sound("rocket.mp3"), "git");
  }

  if (cmd.includes("git pull")) {
    playSound(sound("notify.mp3"), "git-pull");
  }

  if (cmd.includes("git commit")) {
    playSound(sound("success.mp3"), "git-commit");
  }

  // 📦 Package managers
  if (
    cmd.includes("npm install") ||
    cmd.includes("yarn") ||
    cmd.includes("pnpm install")
  ) {
    playSound(sound("notify.mp3"), "install");
  }

  if (cmd.includes("npm run build")) {
    playSound(sound("success.mp3"), "build");
  }

  if (cmd.includes("npm start") || cmd.includes("dev")) {
    playSound(sound("notify.mp3"), "dev-start");
  }

  // 🧪 Testing
  if (cmd.includes("test")) {
    playSound(sound("notify.mp3"), "test");
  }

  // 🧨 Dangerous / fun triggers
  if (cmd.includes("rm -rf") || cmd.includes("del ")) {
    playSound(sound("boom.mp3"), "danger");
  }
}

export function deactivate() {}
