import { app, BrowserWindow, ipcMain, dialog, protocol } from 'electron'
import path from 'path'
import fs from 'fs'
import { execSync, spawn } from 'child_process'

let mainWindow: BrowserWindow | null = null

const DIST_PATH = path.join(__dirname, '../dist')
const PRELOAD_PATH = path.join(__dirname, './preload.js')

// Store file path from "Open with" or command-line
let pendingFilePath: string | null = null

// Check if a file path was passed as argument
const args = process.argv.slice(1)
if (args.length > 0 && !args[0].startsWith('--')) {
  const filePath = args[0]
  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath).toLowerCase()
    const videoExts = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.m4v', '.rmvb', '.ts']
    if (videoExts.includes(ext)) {
      pendingFilePath = filePath
      console.log('[Startup] Pending file:', filePath)
    }
  }
}

// Find ffmpeg on the system
function findFfmpeg(): string | null {
  try {
    const result = execSync('where ffmpeg', { encoding: 'utf-8', timeout: 5000 }).trim()
    const firstLine = result.split('\n')[0].trim()
    if (fs.existsSync(firstLine)) return firstLine
  } catch {}

  // Common install paths
  const commonPaths = [
    'C:\\ffmpeg\\bin\\ffmpeg.exe',
    'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
    path.join(process.env.LOCALAPPDATA || '', 'ffmpeg\\bin\\ffmpeg.exe'),
  ]
  for (const p of commonPaths) {
    if (fs.existsSync(p)) return p
  }
  return null
}

const ffmpegPath = findFfmpeg()
console.log('[FFmpeg] Path:', ffmpegPath || 'NOT FOUND')

// Formats Chromium can play natively
const NATIVE_FORMATS = ['.mp4', '.webm', '.ogg']

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a1a',
    webPreferences: {
      preload: PRELOAD_PATH,
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../build/icon.png'),
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(DIST_PATH, 'index.html'))
    mainWindow.webContents.on('before-input-event', (_event, input) => {
      if (input.key === 'F12' || (input.control && input.shift && input.key === 'I')) {
        mainWindow?.webContents.toggleDevTools()
      }
    })
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Send pending file to renderer once it's ready
  mainWindow.webContents.on('did-finish-load', () => {
    if (pendingFilePath && mainWindow) {
      console.log('[Startup] Sending file to renderer:', pendingFilePath)
      mainWindow.webContents.send('open-file', pendingFilePath)
      pendingFilePath = null
    }
  })
}

app.whenReady().then(() => {
  // Register protocol for serving local video files
  protocol.registerFileProtocol('local-video', (request, callback) => {
    const filePath = decodeURIComponent(request.url.replace('local-video://', ''))
    callback({ path: filePath })
  })

  // Register protocol for ffmpeg-transcoded video streaming
  protocol.registerStreamProtocol('ffmpeg-video', (request, callback) => {
    const filePath = decodeURIComponent(request.url.replace('ffmpeg-video://', ''))

    if (!ffmpegPath || !fs.existsSync(filePath)) {
      callback({ statusCode: 404, headers: {}, data: null as any })
      return
    }

    console.log('[FFmpeg] Streaming:', filePath)

    // Use ffmpeg to remux to MP4 (fast, no re-encoding)
    const ffmpeg = spawn(ffmpegPath, [
      '-i', filePath,
      '-c', 'copy',           // Copy streams, no re-encoding
      '-f', 'mp4',            // Output format
      '-movflags', 'frag_keyframe+empty_moov',  // Streaming-friendly MP4
      'pipe:1'                // Output to stdout
    ], { stdio: ['pipe', 'pipe', 'pipe'] })

    const chunks: Buffer[] = []
    ffmpeg.stdout.on('data', (chunk: Buffer) => chunks.push(chunk))

    ffmpeg.on('close', () => {
      const buffer = Buffer.concat(chunks)
      const stream = require('stream')
      const readable = new stream.Readable()
      readable.push(buffer)
      readable.push(null)
      callback({
        statusCode: 200,
        headers: { 'Content-Type': 'video/mp4' },
        data: readable
      })
    })

    ffmpeg.on('error', (err) => {
      console.error('[FFmpeg] Error:', err.message)
      callback({ statusCode: 500, headers: {}, data: null as any })
    })
  })

  // Handle "Open with" when app is already running
  const gotLock = app.requestSingleInstanceLock()
  if (!gotLock) {
    app.quit()
  } else {
    app.on('second-instance', (_event, argv) => {
      // Someone tried to run a second instance, focus our window
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.focus()

        // Check if a file was passed
        const fileArg = argv.find(arg => {
          if (!arg || arg.startsWith('--')) return false
          const ext = path.extname(arg).toLowerCase()
          return ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.m4v', '.rmvb', '.ts'].includes(ext)
        })
        if (fileArg && fs.existsSync(fileArg)) {
          console.log('[Second Instance] Opening file:', fileArg)
          mainWindow.webContents.send('open-file', fileArg)
        }
      }
    })
  }

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC: Check if ffmpeg is available
ipcMain.handle('ffmpeg:available', async () => {
  return !!ffmpegPath
})

// IPC: Check if file needs ffmpeg
ipcMain.handle('ffmpeg:needed', async (_event, filePath: string) => {
  const ext = path.extname(filePath).toLowerCase()
  return !NATIVE_FORMATS.includes(ext)
})

// IPC: Get video URL (native or ffmpeg)
ipcMain.handle('getVideoUrl', async (_event, filePath: string) => {
  const ext = path.extname(filePath).toLowerCase()

  if (NATIVE_FORMATS.includes(ext) || !ffmpegPath) {
    // Play natively
    return { url: filePath, native: true }
  } else {
    // Use ffmpeg to remux
    return { url: `ffmpeg-video://${encodeURIComponent(filePath)}`, native: false }
  }
})

// IPC: Open folder dialog
ipcMain.handle('dialog:openFolder', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  if (result.canceled || result.filePaths.length === 0) return null
  return result.filePaths[0]
})

// IPC: Open file dialog
ipcMain.handle('dialog:openFiles', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Videos', extensions: ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', 'wmv', 'm4v', 'rmvb', 'ts'] }
    ]
  })
  if (result.canceled || result.filePaths.length === 0) return null
  return result.filePaths
})

// IPC: Scan folder for video files (recursive)
ipcMain.handle('fs:scanVideos', async (_event, folderPath: string) => {
  const videoExts = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.m4v', '.rmvb', '.ts']
  const results: Array<{ name: string; path: string; size: number }> = []

  console.log('[Scan] Scanning:', folderPath)

  function scanDir(dir: string) {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      console.log(`[Scan] ${dir} → ${entries.length} entries`)
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          scanDir(fullPath)
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase()
          if (videoExts.includes(ext)) {
            console.log(`[Scan] Found: ${entry.name}`)
            results.push({
              name: entry.name,
              path: fullPath,
              size: fs.statSync(fullPath).size
            })
          }
        }
      }
    } catch (e: any) {
      console.log(`[Scan] Error in ${dir}:`, e.message)
    }
  }

  scanDir(folderPath)
  console.log(`[Scan] Total: ${results.length} videos`)
  return results
})

// IPC: File operations
ipcMain.handle('fs:readFileBase64', async (_event, filePath: string) => {
  try { return fs.readFileSync(filePath).toString('base64') } catch { return null }
})

ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window:close', () => mainWindow?.close())

ipcMain.handle('fs:exists', async (_event, filePath: string) => fs.existsSync(filePath))

ipcMain.handle('fs:stat', async (_event, filePath: string) => {
  try {
    const stat = fs.statSync(filePath)
    return { size: stat.size, mtime: stat.mtime.toISOString() }
  } catch { return null }
})
