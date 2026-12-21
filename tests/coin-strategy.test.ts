import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GameStageType } from '../src-backend/TFTProtocol';
import type { GameStageEvent } from '../src-backend/services/GameStageMonitor';
import { strategyService as strategy } from '../src-backend/services/StrategyService';
import { gameStateManager as state } from '../src-backend/services/GameStateManager';

const io = vi.hoisted(() => ({
    coin: vi.fn<() => Promise<number | null>>(), shop: vi.fn(), bench: vi.fn(), board: vi.fn(),
    equip: vi.fn(), click: vi.fn(), reset: vi.fn(), roll: vi.fn(), loot: vi.fn(),
    stage: new Set<(event: GameStageEvent) => Promise<void>>(),
}));
vi.mock('../src-backend/TftOperator', () => ({ tftOperator: {
    getCoinCount: io.coin, getShopInfo: io.shop, getBenchInfo: io.bench, getFightBoardInfo: io.board,
    getEquipInfo: io.equip, getLevelInfo: async () => null, selfResetPosition: io.reset,
    refreshShop: io.roll, getLootOrbs: io.loot, getStreak: async () => null,
} }));
vi.mock('../src-backend/tft', () => ({ mouseController: { clickAt: io.click }, MouseButtonType: { LEFT: 'left' } }));
vi.mock('../src-backend/utils/HelperTools', () => ({ sleep: vi.fn() }));
vi.mock('../src-backend/utils/Logger', () => ({ logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../src-backend/utils/SettingsStore', () => ({ settingsStore: {
    get: (key: string) => key === 'selectedLineupIds' ? ['a', 'b'] : undefined,
} }));
vi.mock('../src-backend/lineup', async () => {
    const { CURRENT_SEASON } = await import('../src-backend/TFTInfo/SeasonRegistry');
    return { lineupLoader: { getLineup: (id: string) => ({ id, name: id, season: CURRENT_SEASON, stages: {} }) } };
});
vi.mock('../src-backend/services/GameStageMonitor', () => ({ gameStageMonitor: {
    on: (key: string, fn: (e: GameStageEvent) => Promise<void>) => { if (key === 'stageChange') io.stage.add(fn); },
    off: (key: string, fn: (e: GameStageEvent) => Promise<void>) => { if (key === 'stageChange') io.stage.delete(fn); },
    isFighting: false,
} }));

async function stage(type: GameStageType, round = 3) {
    const stage = type === GameStageType.EARLY_PVE ? 1 : 3;
    expect(io.stage.size).toBe(1);
    for (const notify of io.stage) {
        await notify({ type, stage, round, stageText: `${stage}-${round}`, isNewStage: false });
    }
}

beforeEach(() => {
    vi.resetAllMocks();
    io.shop.mockResolvedValue(Array(5).fill(null));
    io.coin.mockResolvedValue(null);
    io.equip.mockResolvedValue([]);
    io.bench.mockResolvedValue(Array(9).fill(null));
    io.board.mockResolvedValue(Array(28).fill(null));
    io.loot.mockResolvedValue([]);
    expect(strategy.initialize()).toBe(true);
    strategy.subscribe();
});
afterEach(() => {
    strategy.reset();
    expect(io.stage.size).toBe(0);
});

it.each([GameStageType.PVP, GameStageType.PVE, GameStageType.EARLY_PVE])('%s：读数无效，跳过右键扫描及阶段策略', async type => {
    await stage(type);
    expect(io.coin).toHaveBeenCalledTimes(1);
    expect(io.bench).not.toHaveBeenCalled();
    expect(io.board).not.toHaveBeenCalled();
    expect(io.click).not.toHaveBeenCalled();
    expect(io.reset).not.toHaveBeenCalled();
    expect(state.getSnapshotSync()).toBeNull();
});

it.each([GameStageType.AUGMENT, GameStageType.STAR_GOD_CHOOSE, GameStageType.GRAND_BLESSING, GameStageType.MINOR_BLESSING])(
    '%s：选择后才出现的读数失败不能触发后续操作', async type => {
        await stage(type);
        expect(io.click).toHaveBeenCalledTimes(1);
        expect(io.click).toHaveBeenCalledBefore(io.coin);
        expect(io.bench).not.toHaveBeenCalled();
        expect(io.reset).not.toHaveBeenCalled();
        expect(io.loot).not.toHaveBeenCalled();
    });

it('失效清除旧余额，真零值可以重新建立快照', async () => {
    io.coin.mockResolvedValueOnce(27).mockResolvedValueOnce(null).mockResolvedValueOnce(0);
    await strategy.refreshGameState();
    expect(state.getSnapshotSync()?.gold).toBe(27);
    await strategy.refreshGameState();
    expect(state.getSnapshotSync()).toBeNull();
    await strategy.refreshGameState();
    expect(state.getSnapshotSync()?.gold).toBe(0);
    expect(io.bench).toHaveBeenCalledTimes(2);
    expect(io.board).toHaveBeenCalledTimes(2);
});

it.each(['coin', 'shop'] as const)('%s 异常不保留上一次的快照', async field => {
    io.coin.mockResolvedValue(10);
    await strategy.refreshGameState();
    io[field].mockRejectedValueOnce(new Error('read failed'));
    await stage(GameStageType.PVP);
    expect(state.hasSnapshot()).toBe(false);
    expect(io.bench).toHaveBeenCalledTimes(1);
    expect(io.reset).not.toHaveBeenCalled();
});

it('商店重读失败：不复用旧余额，停止循环并跳过收尾输入', async () => {
    io.coin.mockResolvedValueOnce(32).mockResolvedValueOnce(null).mockResolvedValue(0);
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(io.coin).toHaveBeenCalledTimes(2);
    expect(state.hasSnapshot()).toBe(false);
    expect(io.equip).toHaveBeenCalledTimes(1);
    expect(io.loot).not.toHaveBeenCalled();
    expect(io.reset).toHaveBeenCalledTimes(1);
    expect(io.reset).toHaveBeenCalledBefore(io.roll);
});

it('商店重读为零时正常结束，不误判为失败', async () => {
    io.coin.mockResolvedValueOnce(32).mockResolvedValue(0);
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(state.getSnapshotSync()?.gold).toBe(0);
    expect(io.loot).toHaveBeenCalledTimes(1);
    expect(io.reset).toHaveBeenCalledTimes(2);
});

function delayCoin() {
    let finish: (value: number | null) => void = () => { throw new Error('read not started'); };
    io.coin.mockReturnValueOnce(new Promise<number | null>(resolve => { finish = resolve; }));
    return finish;
}

it('重置后到达的旧读数不能恢复快照或触发扫描', async () => {
    const finish = delayCoin();
    const old = strategy.refreshGameState();
    strategy.reset();
    finish(31);
    await old;
    expect(state.hasSnapshot()).toBe(false);
    expect(io.bench).not.toHaveBeenCalled();
});

it.each([36, null])('较晚完成的旧读数 %s 不得更改较新的快照', async oldValue => {
    const finish = delayCoin();
    const old = strategy.refreshGameState();
    io.coin.mockResolvedValue(7);
    await strategy.refreshGameState();
    finish(oldValue);
    await old;
    expect(state.getSnapshotSync()?.gold).toBe(7);
    expect(io.bench).toHaveBeenCalledTimes(1);
});

it('备战席扫描期间重置，不能继续扫描棋盘或恢复快照', async () => {
    io.coin.mockResolvedValue(19);
    io.bench.mockImplementationOnce(async () => { strategy.reset(); return []; });
    await strategy.refreshGameState();
    expect(io.bench).toHaveBeenCalledTimes(1);
    expect(io.board).not.toHaveBeenCalled();
    expect(state.hasSnapshot()).toBe(false);
});

it('商店重读抛错也不能在 finally 中发出输入', async () => {
    io.coin.mockResolvedValueOnce(32).mockRejectedValueOnce(new Error('read failed'));
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(io.loot).not.toHaveBeenCalled();
    expect(io.reset).toHaveBeenCalledTimes(1);
    expect(state.hasSnapshot()).toBe(false);
});

it.each([NaN, -1, 1.5, Infinity])('不接受不合法的余额 %s', async value => {
    io.coin.mockResolvedValue(value);
    await stage(GameStageType.PVP);
    expect(io.bench).not.toHaveBeenCalled();
    expect(state.hasSnapshot()).toBe(false);
});

it('商店采集不完整时不发布快照', async () => {
    io.coin.mockResolvedValue(7);
    io.shop.mockResolvedValueOnce([]);
    await strategy.refreshGameState();
    expect(state.hasSnapshot()).toBe(false);
    expect(io.bench).not.toHaveBeenCalled();
});

it('刷新商店本身异常时不得继续沿用原余额或发起收尾输入', async () => {
    io.coin.mockResolvedValueOnce(32);
    io.roll.mockRejectedValueOnce(new Error('refresh failed'));
    await stage(GameStageType.PVP, 2);
    expect(state.hasSnapshot()).toBe(false);
    expect(io.loot).not.toHaveBeenCalled();
    expect(io.reset).toHaveBeenCalledTimes(1);
});

it.each([null, 8])('商店重读期间有新快照，过期读数 %s 不能修改它', async value => {
    io.coin.mockResolvedValueOnce(32).mockImplementationOnce(async () => {
        io.coin.mockResolvedValue(6);
        await strategy.refreshGameState();
        return value;
    });
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(io.loot).not.toHaveBeenCalled();
    expect(io.reset).toHaveBeenCalledTimes(1);
    expect(state.getSnapshotSync()?.gold).toBe(6);
});
