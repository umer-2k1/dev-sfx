# Dev SFX

Adds sound effects to your development workflow. Get audio feedback when your builds succeed, fail, or when git operations complete.

## Features

- **Build Success** - Hear a celebratory sound when your build/tasks complete successfully
- **Build Failed** - Get an audible alert when builds fail
- **Git Push** - Play a rocket sound when you push to a remote repository
- **Package Install** - Notification sound when npm install or yarn completes

## Commands

| Command | Description |
|---------|-------------|
| `DevSoundFX: Toggle` | Enable/disable all sound effects |
| `DevSoundFX: Set Volume` | Adjust the volume level (0.0 - 2.0) |

## Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `devsoundfx.enabled` | boolean | `true` | Enable/disable the extension |
| `devsoundfx.volume` | number | `1` | Volume level (0.0 - 2.0) |

## Requirements

- VS Code 1.109.0 or higher
- Node.js (for sound playback)

## Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Open in VS Code:
   ```bash
   code .
   ```

## Development

### Build

```bash
npm run compile
```

### Run in Development Mode

1. Press `F5` in VS Code to open the Extension Development Host
2. The extension will be loaded and activated

### Run Tests

```bash
npm test
```

### Scripts

| Script | Description |
|--------|-------------|
| `npm run compile` | Build and copy sound files |
| `npm run watch` | Watch mode for development |
| `npm run lint` | Run ESLint |
| `npm run check-types` | Run TypeScript type checking |
| `npm run test` | Run tests |

## Project Structure

```
dev-sfx/
├── src/
│   ├── extension.ts        # Main extension entry
│   ├── sounds/             # Sound effect files
│   │   ├── boom.mp3        # Error/failure sound
│   │   ├── notify.mp3      # Install notification
│   │   ├── rocket.mp3      # Git push sound
│   │   └── success.mp3     # Success sound
│   └── test/
│       └── extension.test.ts
├── dist/                   # Compiled output
├── package.json
├── esbuild.js             # Build configuration
└── tsconfig.json
```

## License

MIT
