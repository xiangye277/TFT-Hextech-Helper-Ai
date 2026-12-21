import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

function requireFile(path) {
    const target = resolve(root, path);
    const stat = statSync(target, { throwIfNoEntry: false });
    if (!stat?.isFile() || !stat.size) throw new Error(`文件缺失或为空：${path}`);
    return target;
}

function checkSources() {
    for (const dir of ['public/TFTInfo', 'public/resources', 'public/GameConfig']) {
        const pin = git('rev-parse', `HEAD:${dir}`);
        const actual = git('-C', dir, 'rev-parse', 'HEAD');
        if (actual !== pin || git('-C', dir, 'status', '--porcelain', '--untracked-files=no')) {
            throw new Error(`${dir} 与主仓锁定版本不符。先保留本地改动，再检查 git submodule status。`);
        }
        console.log(`${dir} ${pin}`);
    }
    requireFile('public/resources/tessdata/eng.traineddata');
    requireFile('public/resources/tessdata/chi_sim.traineddata');
    requireFile('public/GameConfig/TFTConfig/game.cfg');
}

function checkBundle() {
    requireFile('out/main/index.js');
    requireFile('out/preload/preload.cjs');
    for (const path of ['out/renderer/index.html', 'out/renderer/overlay/overlay.html']) {
        const file = requireFile(path);
        const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
        const refs = [...html.matchAll(/(?:src|href)="(\.[^"]+\.(?:js|css))"/g)];
        const entry = /<script\b(?=[^>]*\stype="module")[^>]*\ssrc="(\.[^"]+\.js)"[^>]*>/i.exec(html);
        if (!entry) throw new Error(`缺少脚本入口：${path}`);
        requireFile(resolve(dirname(file), entry[1]));
        for (const [, ref] of refs) requireFile(resolve(dirname(file), ref));
        console.log(`${path}：已检查 ${refs.length} 个本地脚本和样式引用`);
    }
}

switch (process.argv[2]) {
    case 'source': checkSources(); break;
    case 'bundle': checkBundle(); break;
    default: throw new Error('用法：node scripts/verify-project.mjs source|bundle');
}
