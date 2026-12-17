console.log('Renderer process started');

const testButton = document.getElementById('btn_test');
const display = document.getElementById('display');
const infoArch = document.getElementById('info1');
const infoPlatform = document.getElementById('info2');
const infoCwd = document.getElementById('info3');
const printOutput = document.getElementById('print');

const systemInfo = window.electronAPI.getSystemInfo();
infoArch.textContent = systemInfo.arch;
infoPlatform.textContent = systemInfo.platform;
infoCwd.textContent = systemInfo.cwd;

testButton.addEventListener('click', () => {
    display.textContent += 'TEST! ';
    console.log('Button clicked');
    window.electronAPI.sendTest('TEST MESSAGE: Button clicked');
});

window.electronAPI.onPrint((message) => {
    console.log('Received:', message);
    printOutput.textContent = message;
});
