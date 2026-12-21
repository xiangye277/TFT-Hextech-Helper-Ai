import { afterEach, beforeEach, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

let root: string;
const pages = ['out/renderer/index.html', 'out/renderer/overlay/overlay.html'];
const entry = '<script type="module" crossorigin src="./entry.js"></script>';
const preload = '<link rel="modulepreload" href="./vendor.js">';

function put(file: string, text: string) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
}

function verify() {
    return spawnSync(process.execPath, ['scripts/verify-project.mjs', 'bundle'], { cwd: root, encoding: 'utf8' });
}

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'tft-check-'));
    mkdirSync(join(root, 'scripts'));
    copyFileSync('scripts/verify-project.mjs', join(root, 'scripts/verify-project.mjs'));
    put('out/main/index.js', 'export {};');
    put('out/preload/preload.cjs', 'module.exports = {};');
    for (const page of pages) {
        put(page, entry + preload);
        put(join(dirname(page), 'entry.js'), 'export {};');
        put(join(dirname(page), 'vendor.js'), 'export {};');
    }
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

it('两个页面都含实际脚本入口时通过', () => {
    expect(verify().status).toBe(0);
});

it.each(pages)('%s 只剩预加载链接时拒绝通过', page => {
    put(page, preload);
    const result = verify();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`缺少脚本入口：${page}`);
});
