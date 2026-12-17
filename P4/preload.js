const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getSystemInfo: () => ({
        arch: process.arch,
        platform: process.platform,
        cwd: process.cwd()
    }),
    sendTest: (msg) => ipcRenderer.invoke('test', msg),
    onPrint: (callback) => ipcRenderer.on('print', (_event, message) => callback(message))
});
