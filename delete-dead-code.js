import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, 'src');

function getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            getAllFiles(filePath, fileList);
        } else {
            if (filePath.match(/\.(js|jsx|ts|tsx)$/)) {
                fileList.push(filePath);
            }
        }
    }
    return fileList;
}

const allFiles = getAllFiles(srcDir);
const incomingEdges = {};

allFiles.forEach(f => incomingEdges[f] = 0);

// Set entry points that are ALWAYS considered used
const entryPoints = [
    path.join(srcDir, 'main.jsx'),
    path.join(srcDir, 'App.jsx'),
    path.join(srcDir, 'app-routes.jsx'),
    path.join(srcDir, 'Content.jsx'),
    path.join(srcDir, 'UnauthenticatedContent.jsx'),
    path.join(srcDir, 'app-info.jsx'),
    path.join(srcDir, 'polyfills.jsx'),
    path.join(srcDir, 'reportWebVitals.jsx'),
    path.join(srcDir, 'setupTests.jsx')
];

// Dynamically routed pages are also entry points
allFiles.forEach(f => {
    if (f.includes(path.join(srcDir, 'pages'))) {
        entryPoints.push(f);
    }
});

// Seed entry points
entryPoints.forEach(f => {
    if (incomingEdges[f] !== undefined) {
        incomingEdges[f] = 1; 
    }
});

allFiles.forEach(f => {
    const content = fs.readFileSync(f, 'utf8');
    
    // Quick and dirty regex to find imports (both static and dynamic)
    const importRegex = /import\s+.*?from\s+['"]([^'"]+)['"]/g;
    const dynamicImportRegex = /import\(['"]([^'"]+)['"]\)/g;
    const lazyImportRegex = /lazy\(\(\)\s*=>\s*import\(['"]([^'"]+)['"]\)/g;
    
    let match;
    const allImports = [];
    while ((match = importRegex.exec(content)) !== null) {
        allImports.push(match[1]);
    }
    while ((match = dynamicImportRegex.exec(content)) !== null) {
        allImports.push(match[1]);
    }
    while ((match = lazyImportRegex.exec(content)) !== null) {
        allImports.push(match[1]);
    }

    allImports.forEach(imp => {
        let resolvedPath = null;
        if (imp.startsWith('.')) {
            resolvedPath = path.resolve(path.dirname(f), imp);
        } else if (imp.startsWith('@/') || imp.startsWith('components/') || imp.startsWith('utils/') || imp.startsWith('hooks/') || imp.startsWith('layouts/') || imp.startsWith('api/') || imp.startsWith('store/') || imp.startsWith('IndexedDB/') || imp.startsWith('i18n/')) {
            const noAlias = imp.replace(/^@\//, '');
            resolvedPath = path.join(srcDir, noAlias);
        }

        if (resolvedPath) {
            const extensions = ['', '.js', '.jsx', '.ts', '.tsx', '/index.js', '/index.jsx', '/index.ts', '/index.tsx'];
            for (const ext of extensions) {
                const tryPath = resolvedPath + ext;
                if (incomingEdges[tryPath] !== undefined) {
                    incomingEdges[tryPath]++;
                }
            }
        }
    });
});

let deletedCount = 0;
console.log("🔍 Đang quét các file rác không được import...");

let anyDeleted = false;
for (const file of allFiles) {
    if (incomingEdges[file] === 0) {
        try {
            fs.unlinkSync(file);
            console.log(`✅ Đã xóa file rác: ${path.relative(__dirname, file)}`);
            deletedCount++;
            anyDeleted = true;
        } catch (e) {
            console.error(`❌ Lỗi khi xóa ${path.relative(__dirname, file)}:`, e.message);
        }
    }
}

if (!anyDeleted) {
    console.log("🎉 Không tìm thấy file rác nào, project đã rất sạch sẽ!");
} else {
    console.log(`\n✨ Xong! Đã dọn dẹp thành công ${deletedCount} file rác mồ côi.`);
}
