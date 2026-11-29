import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const output = process.argv[2];
if (!output) throw new Error('用法：node scripts/build.mjs <输出目录>');

const scripts = {
    sb6657: 'sb6657.user.js',
    douyin: 'douyin++.user.js',
};

function readMetadata(name, source) {
    const header = /^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==\r?$/m.exec(source);
    if (!header) throw new Error(`${name} 缺少完整的油猴文件头`);

    function field(key) {
        const pattern = new RegExp(`^//[ \\t]+@${key}[ \\t]+(\\S+)[ \\t]*\\r?$`, 'gm');
        const matches = [...header[1].matchAll(pattern)];
        if (matches.length !== 1) throw new Error(`${name} 需要一个 @${key}`);
        return matches[0][1];
    }

    const version = field('version');
    const parts = /^v(\d{4})\.(\d{2})\.(\d{2})\.(\d{2,})$/.exec(version);
    if (!parts) throw new Error(`${name} 的版本格式应为 vYYYY.MM.DD.NN`);
    const updatedAt = parts.slice(1, 4).join('-');
    const date = new Date(`${updatedAt}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== updatedAt) {
        throw new Error(`${name} 的版本日期无效：${updatedAt}`);
    }

    const localVersion = /^\s*const CURRENT_VERSION = (['"])([^'"]+)\1;/m.exec(source)?.[2];
    if (localVersion !== version) throw new Error(`${name} 的 CURRENT_VERSION 与 @version 不一致`);

    const url = `/${name}`;
    for (const key of ['downloadURL', 'updateURL']) {
        if (field(key) !== `https://sb6657.cn${url}`) throw new Error(`${name} 的 @${key} 必须指向官网固定地址`);
    }
    return { version, updatedAt, url };
}

await mkdir(output, { recursive: true });
const manifest = {};
for (const [key, name] of Object.entries(scripts)) {
    if (resolve(output, name) === resolve(name)) throw new Error('请使用单独的输出目录');
    const data = await readFile(name);
    manifest[key] = readMetadata(name, data.toString('utf8'));
    await writeFile(join(output, name), data);
    await writeFile(join(output, `${name}.gz`), gzipSync(data, { level: 9 }));
}
await writeFile(join(output, 'userscripts.json'), JSON.stringify(manifest, null, 2) + '\n');
