const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    sendTest: (msg) => ipcRenderer.invoke('test', msg),
    onPrint: (callback) => ipcRenderer.on('print', (_event, message) => callback(message))
});
