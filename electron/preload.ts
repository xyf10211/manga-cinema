import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Dialog
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  openFiles: () => ipcRenderer.invoke('dialog:openFiles'),

  // File system
  scanVideos: (folderPath: string) => ipcRenderer.invoke('fs:scanVideos', folderPath),
  readFileBase64: (filePath: string) => ipcRenderer.invoke('fs:readFileBase64', filePath),
  fileExists: (filePath: string) => ipcRenderer.invoke('fs:exists', filePath),
  fileStat: (filePath: string) => ipcRenderer.invoke('fs:stat', filePath),

  // FFmpeg
  ffmpegAvailable: () => ipcRenderer.invoke('ffmpeg:available'),
  ffmpegNeeded: (filePath: string) => ipcRenderer.invoke('ffmpeg:needed', filePath),
  getVideoUrl: (filePath: string) => ipcRenderer.invoke('getVideoUrl', filePath),

  // Open file from "Open with" or drag-and-drop
  onOpenFile: (callback: (filePath: string) => void) => {
    ipcRenderer.on('open-file', (_event, filePath) => callback(filePath))
  },

  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
})
