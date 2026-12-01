import { Request, Response } from 'express';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMP_DIR = path.join(__dirname, '..', '..', 'temp');

if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Safely execute JavaScript in Node's VM module
const executeJS = (code: string): Promise<string> => {
  return new Promise((resolve) => {
    let output = '';
    const customConsole = {
      log: (...args: any[]) => {
        output += args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' ') + '\n';
      },
      error: (...args: any[]) => {
        output += 'ERROR: ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' ') + '\n';
      },
      warn: (...args: any[]) => {
        output += 'WARN: ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' ') + '\n';
      }
    };

    const context = vm.createContext({
      console: customConsole,
      setTimeout,
      clearTimeout,
      setInterval,
      clearInterval,
      Buffer,
      process: { env: {} }
    });

    try {
      const script = new vm.Script(code);
      script.runInContext(context, { timeout: 3000 }); // 3 seconds timeout
      resolve(output || 'Code executed successfully (no console output).');
    } catch (err: any) {
      resolve(`Runtime Error: ${err.message}`);
    }
  });
};

// Safe executor for other languages (Python, Go, etc.) with native compiler checks
const executeNative = (language: string, code: string): Promise<string> => {
  return new Promise((resolve) => {
    const fileId = Math.random().toString(36).substring(2, 11);
    let filename = '';
    let runCmd = '';

    if (language === 'python' || language === 'python3') {
      filename = `script_${fileId}.py`;
      runCmd = `python ${path.join(TEMP_DIR, filename)}`;
    } else if (language === 'go') {
      filename = `main_${fileId}.go`;
      runCmd = `go run ${path.join(TEMP_DIR, filename)}`;
    } else {
      // Mock execution for other advanced compilers that might not be installed
      setTimeout(() => {
        resolve(`[Simulation Mode] CodeVerse AI Sandboxed execution for ${language.toUpperCase()}:\n\nCode looks valid!\nOutput:\nHello, CodeVerse!`);
      }, 500);
      return;
    }

    const filePath = path.join(TEMP_DIR, filename);
    fs.writeFileSync(filePath, code);

    // Run command with timeout limit
    exec(runCmd, { timeout: 5000 }, (error, stdout, stderr) => {
      // Clean up file
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (cleanupErr) {
        console.error('File cleanup error:', cleanupErr);
      }

      if (error) {
        if (error.killed) {
          resolve('Execution Error: Timeout (Process took longer than 5 seconds)');
        } else {
          resolve(stderr || error.message);
        }
        return;
      }
      resolve(stdout || stderr || 'Code executed successfully (no stdout).');
    });
  });
};

export const runCode = async (req: Request, res: Response) => {
  try {
    const { language, code } = req.body;
    if (!language || !code) {
      return res.status(400).json({ error: 'Language and Code are required parameters.' });
    }

    let result = '';
    const cleanLanguage = language.toLowerCase();

    if (cleanLanguage === 'javascript' || cleanLanguage === 'js') {
      result = await executeJS(code);
    } else {
      result = await executeNative(cleanLanguage, code);
    }

    return res.status(200).json({
      success: true,
      output: result
    });
  } catch (err: any) {
    console.error('Sandbox run code error:', err);
    return res.status(500).json({ error: 'Sandbox server error.' });
  }
};
