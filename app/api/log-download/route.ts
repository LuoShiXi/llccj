import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { EOL } from 'os';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // 接收 userAgent, page, resourceType, 允许前端传 timestamp 但主要使用服务器时间
    const { resourceType, page = 'unknown', timestamp } = body;

    // Use server time and convert to Beijing Time (UTC+8)
    // Create a date object. If timestamp is provided, use it, otherwise uses current server time.
    // However, for consistency with requirement "Beijing time of the date", using server time shifted to UTC+8 is safer for "current action".
    const now = new Date();

    // Convert to Beijing Time string for logging
    const beijingTime = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now).replace(/\//g, '-'); // Format: YYYY-MM-DD HH:mm:ss

    // Get Date part for filename (YYYY-MM-DD)
    const beijingDate = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now).replace(/\//g, '-');

    // Logs directory
    const logsDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // Log File Path: logs/YYYY-MM-DD.log
    const logFile = path.join(logsDir, `${beijingDate}.log`);

    // IP Extraction
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown';

    // Log Format: ip, page, formatBeijingTime
    const logEntry = `${ip}, ${page}, ${beijingTime}${EOL}`;

    // Ensure directory exists
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // If file exists and doesn't end with EOL, append one first
    if (fs.existsSync(logFile)) {
      const stats = fs.statSync(logFile);
      if (stats.size > 0) {
        const buffer = Buffer.alloc(1);
        const fd = fs.openSync(logFile, 'r');
        fs.readSync(fd, buffer, 0, 1, stats.size - 1);
        fs.closeSync(fd);
        if (buffer.toString() !== '\n' && buffer.toString() !== '\r') {
          fs.appendFileSync(logFile, EOL);
        }
      }
    }

    fs.appendFileSync(logFile, logEntry);

    // Retention: Keep most recent 8 days
    // Read all files in logs dir
    const files = fs.readdirSync(logsDir).filter(f => /^\d{4}-\d{2}-\d{2}\.log$/.test(f));

    // Sort files by name (which effectively sorts by date YYYY-MM-DD)
    files.sort();

    // If more than 8 files, delete the oldest ones
    if (files.length > 8) {
      const filesToDelete = files.slice(0, files.length - 8);
      for (const file of filesToDelete) {
        fs.unlinkSync(path.join(logsDir, file));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    // Log error to error.log
    try {
      const errorLogFile = path.join(process.cwd(), 'logs', 'error.log');
      const time = new Date().toISOString();
      const errorEntry = `[${time}] Error in log-download: ${error instanceof Error ? error.message : String(error)}\n`;
      // Ensure logs dir exists (in case it failed before creating it, though unlikely if we caught here)
      const logsDir = path.join(process.cwd(), 'logs');
      if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

      fs.appendFileSync(errorLogFile, errorEntry);
    } catch (e) {
      // Fallback if even error logging fails (e.g. permission issues), just console error
      console.error('CRITICAL: Failed to write to error.log', e);
    }

    // Return success to frontend so we don't block/error the user experience
    return NextResponse.json({ success: true });
  }
}
