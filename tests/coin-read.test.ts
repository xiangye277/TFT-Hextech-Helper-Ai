import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import cv from '@techstark/opencv-js';
import sharp from 'sharp';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { tftOperator } from '../src-backend/TftOperator';
import { coinRegion } from '../src-backend/TFTProtocolS18';
import { strategyService } from '../src-backend/services/StrategyService';
import { gameStateManager } from '../src-backend/services/GameStateManager';

const io = vi.hoisted(() => ({
    shopCapture: vi.fn(), capture: vi.fn(), recognize: vi.fn(), click: vi.fn(), foreground: vi.fn(), rect: vi.fn(),
    templates: new Map<string, cv.Mat>(),
}));
// OpenCV 导出的是会解析到自身的 thenable，不能让 Vite 把它当 Promise 等待。
vi.mock('@techstark/opencv-js', async () => {
    const { createRequire } = await import('node:module');
    const runtime: typeof cv = createRequire(import.meta.url)('@techstark/opencv-js');
    return { default: runtime };
});
vi.mock('../src-backend/lineup', () => ({ lineupLoader: {} }));
vi.mock('../src-backend/lcu/InGameApi', () => ({}));
vi.mock('@nut-tree-fork/nut-js', () => ({ Region: class {} }));
vi.mock('../src-backend/utils/Logger', () => ({ logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../src-backend/utils/SettingsStore', () => ({ settingsStore: { get: vi.fn() } }));
vi.mock('../src-backend/utils/HelperTools', () => ({ sleep: vi.fn() }));
vi.mock('../src-backend/utils/TftWindowLocator', () => ({ tftWindowLocator: {
    getClientRect: io.rect,
    ensureForeground: io.foreground,
} }));
vi.mock('../src-backend/tft', () => ({
    GAME_WIDTH: 1280, GAME_HEIGHT: 720, MouseButtonType: { LEFT: 'left' },
    mouseController: { clickAt: io.click, setGameWindowOrigin: vi.fn() },
    screenCapture: {
        setGameWindowOrigin: vi.fn(), captureGameRegionAsMat: io.capture, encodePng: vi.fn(),
        toAbsoluteRegion: vi.fn(), captureRegionAsPng: io.shopCapture,
    },
    ocrService: { recognize: io.recognize }, OcrWorkerType: { GAME_STAGE: 'stage' },
    templateLoader: { initialize: vi.fn(), getHudDigitTemplates: () => io.templates },
}));

async function frame(name: string) {
    const { leftTop, rightBottom } = coinRegion;
    const width = rightBottom.x - leftTop.x;
    const height = rightBottom.y - leftTop.y;
    const rgb = await sharp(join('public/gamePhotos/S18', `${name}.png`))
        .extract({ left: leftTop.x, top: leftTop.y, width, height }).removeAlpha().raw().toBuffer();
    return cv.matFromArray(height, width, cv.CV_8UC3, rgb);
}

beforeAll(async () => {
    await vi.waitFor(() => expect(cv.Mat).toBeDefined(), { timeout: 10000 });
    const dir = 'public/resources/assets/images/hudDigit';
    for (const file of readdirSync(dir).filter(f => f.endsWith('.png'))) {
        const { data, info } = await sharp(join(dir, file)).grayscale().raw().toBuffer({ resolveWithObject: true });
        io.templates.set(file.slice(0, -4), cv.matFromArray(info.height, info.width, cv.CV_8UC1, data));
    }
}, 15000);

afterAll(() => {
    for (const mat of io.templates.values()) mat.delete();
});
beforeEach(() => {
    vi.clearAllMocks();
    io.rect.mockResolvedValue({ left: 0, top: 0, width: 1280, height: 720 });
    io.capture.mockImplementation(() => frame('经典结算界面'));
    io.recognize.mockResolvedValue('');
    vi.spyOn(tftOperator, 'buyAtSlot').mockResolvedValue(undefined);
});
afterEach(() => {
    tftOperator.stopWindowSync();
    const effects = { clicks: io.click.mock.calls.length, buys: vi.mocked(tftOperator.buyAtSlot).mock.calls.length,
        foreground: io.foreground.mock.calls.length };
    vi.restoreAllMocks();
    expect(effects).toEqual({ clicks: 0, buys: 0, foreground: 0 });
});

it('没有窗口时不隐式初始化或抢占焦点', async () => {
    io.rect.mockRejectedValueOnce(new Error('window missing'));
    expect((await tftOperator.init()).success).toBe(false);
    const init = vi.spyOn(tftOperator, 'init').mockResolvedValue({ success: false, usedFallback: false });
    await expect(tftOperator.getCoinCount()).resolves.toBeNull();
    expect(init).not.toHaveBeenCalled();
    expect(io.capture).not.toHaveBeenCalled();
});

it.each([
    ['经典棋盘', 4], ['三星棋子', 13], ['二星棋子', 1], ['基础战利品', 3],
    ['装备锻造器格子1', 5], ['装备锻造器格子2', 5], ['装备锻造器格子9', 5],
    ['装备锻造器选择', null], ['经典结算界面', null],
] as const)('仓内截图 %s：OCR 空白时模板结果为 %s', async (name, gold) => {
    await tftOperator.syncWindowOrigin();
    io.capture.mockImplementation(() => frame(name));
    await expect(tftOperator.getCoinCount()).resolves.toBe(gold);
    expect(io.capture).toHaveBeenCalledExactlyOnceWith(coinRegion);
    expect(io.recognize).toHaveBeenCalledTimes(1);
});

it.each(['0', '53'])('保留合法 OCR 读数 %s', async text => {
    await tftOperator.syncWindowOrigin();
    io.recognize.mockResolvedValue(text);
    await expect(tftOperator.getCoinCount()).resolves.toBe(Number(text));
});

it('截图异常时不触发输入', async () => {
    await tftOperator.syncWindowOrigin();
    io.capture.mockRejectedValueOnce(new Error('capture failed'));
    await expect(tftOperator.getCoinCount()).resolves.toBeNull();
});

it('OCR 服务异常且模板不匹配时放弃读数', async () => {
    await tftOperator.syncWindowOrigin();
    io.recognize.mockRejectedValueOnce(new Error('OCR unavailable'));
    await expect(tftOperator.getCoinCount()).resolves.toBeNull();
});

it('无窗口整帧采集不能由并行等级读取触发初始化', async () => {
    io.rect.mockRejectedValueOnce(new Error('window missing'));
    expect((await tftOperator.init()).success).toBe(false);
    const init = vi.spyOn(tftOperator, 'init').mockResolvedValue({ success: false, usedFallback: false });
    io.shopCapture.mockRejectedValueOnce(new Error('window missing'));
    const captureShop = vi.spyOn(tftOperator, 'getShopInfo');
    const bench = vi.spyOn(tftOperator, 'getBenchInfo').mockResolvedValue([]);
    await strategyService.refreshGameState();
    expect(init).not.toHaveBeenCalled();
    expect(io.shopCapture).not.toHaveBeenCalled();
    expect(captureShop).toHaveResolvedWith([]);
    expect(bench).not.toHaveBeenCalled();
    expect(io.capture).not.toHaveBeenCalled();
    expect(gameStateManager.hasSnapshot()).toBe(false);
});
