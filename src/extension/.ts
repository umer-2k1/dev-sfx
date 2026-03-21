// Checking
import readline from "readline";
import path from "path";
import sound from "sound-play";

// Path to your sound file
const soundPath = path.join(__dirname, "sounds", "boom.mp3");
console.log("Sound path:", soundPath);
// Valid commands
const validCommands = ["start", "help", "exit"];

// Read input from console
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Play sound for wrong command
async function playWrongSound() {
  try {
    await sound.play(soundPath);
  } catch (err: any) {
    console.error("Error playing sound:", err.message);
  }
}

// Listen for user input
console.log("Enter a command (start, help, exit):");

rl.on("line", (input: string) => {
  const command = input.trim().toLowerCase();

  if (validCommands.includes(command)) {
    console.log(`✅ Command accepted: ${command}`);
  } else {
    console.log("❌ Wrong command!");
    playWrongSound();
  }
});
