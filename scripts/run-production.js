/**
 * 生产环境运行脚本
 * 运行已构建的应用程序，而不是使用 Electron 直接运行源代码
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 设置环境变量
process.env.NODE_ENV = 'production';

// 查找可执行文件
const findExecutable = () => {
  const buildPath = path.join(__dirname, '..', 'release', 'build');
  
  // 检查是否存在构建目录
  if (!fs.existsSync(buildPath)) {
    console.error('错误：构建目录不存在，请先运行 npm run dist 构建应用程序。');
    process.exit(1);
  }
  
  // 检查 Windows 平台
  const winPath = path.join(buildPath, 'win-unpacked', 'AhaKnow.exe');
  if (fs.existsSync(winPath)) {
    return winPath;
  }
  
  // 检查 Windows ARM64 平台
  const winArmPath = path.join(buildPath, 'win-arm64-unpacked', 'AhaKnow.exe');
  if (fs.existsSync(winArmPath)) {
    return winArmPath;
  }
  
  // 检查 macOS 平台
  const macPath = path.join(buildPath, 'mac', 'AhaKnow.app', 'Contents', 'MacOS', 'AhaKnow');
  if (fs.existsSync(macPath)) {
    return macPath;
  }
  
  // 检查 Linux 平台
  const linuxPath = path.join(buildPath, 'linux-unpacked', 'ahaknow');
  if (fs.existsSync(linuxPath)) {
    return linuxPath;
  }
  
  console.error('错误：找不到已构建的可执行文件。请先运行 npm run dist 构建应用程序。');
  process.exit(1);
};

// 运行应用程序
const runApp = (execPath) => {
  console.log(`正在启动生产版应用程序: ${execPath}`);
  
  const child = spawn(execPath, [], {
    stdio: 'inherit',
    detached: false
  });
  
  child.on('error', (err) => {
    console.error(`启动应用程序时出错: ${err.message}`);
    process.exit(1);
  });
  
  child.on('exit', (code) => {
    console.log(`应用程序已退出，退出代码: ${code}`);
    process.exit(code);
  });
  
  // 处理进程信号
  process.on('SIGINT', () => {
    child.kill('SIGINT');
  });
  
  process.on('SIGTERM', () => {
    child.kill('SIGTERM');
  });
};

// 主函数
const main = () => {
  const execPath = findExecutable();
  runApp(execPath);
};

main();
