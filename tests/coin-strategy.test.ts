import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GameStageType } from '../src-backend/TFTProtocol';
import { gameStageMonitor as monitor, type GameStageEvent } from '../src-backend/services/GameStageMonitor';
import { getCurrentChessData } from '../src-backend/TFTInfo/SeasonRegistry';
import { strategyService as strategy } from '../src-backend/services/StrategyService';
import { gameStateManager as state } from '../src-backend/services/GameStateManager';

const io = vi.hoisted(() => ({
    coin: vi.fn<() => Promise<number | null>>(), shop: vi.fn(), bench: vi.fn(), board: vi.fn(),
    equip: vi.fn(), click: vi.fn(), reset: vi.fn(), roll: vi.fn(), loot: vi.fn(),
    walk: vi.fn(), sleep: vi.fn(),
}));
vi.mock('../src-backend/TftOperator', () => ({ tftOperator: {
    getCoinCount: io.coin, getShopInfo: io.shop, getBenchInfo: io.bench, getFightBoardInfo: io.board,
    getEquipInfo: io.equip, getLevelInfo: async () => null, selfResetPosition: io.reset,
    selfWalkAround: io.walk, refreshShop: io.roll, getLootOrbs: io.loot, getStreak: async () => null,
    buyAtSlot: () => expect.unreachable('余额失效、商品过期或余额为零时不允许购买'),
} }));
vi.mock('../src-backend/tft', () => ({ mouseController: { clickAt: io.click }, MouseButtonType: { LEFT: 'left', RIGHT: 'right' } }));
vi.mock('../src-backend/utils/HelperTools', () => ({ sleep: io.sleep }));
vi.mock('../src-backend/lcu/InGameApi', () => ({}));
vi.mock('../src-backend/utils/Logger', () => ({ logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../src-backend/utils/SettingsStore', () => ({ settingsStore: {
    get: (key: string) => key === 'selectedLineupIds' ? ['a', 'b'] : undefined,
} }));
vi.mock('../src-backend/lineup', async () => {
    const { CURRENT_SEASON } = await import('../src-backend/TFTInfo/SeasonRegistry');
    return { lineupLoader: { getLineup: (id: string) => ({ id, name: id, season: CURRENT_SEASON, stages: {} }) } };
});

// EventEmitter 不等待异步监听器。逐个 await，明确区分顺序事件与重叠事件。
async function stage(type: GameStageType, round = 3) {
    const stage = type === GameStageType.EARLY_PVE ? 1 : 3;
    const event: GameStageEvent = { type, stage, round, stageText: `${stage}-${round}`, isNewStage: false };
    Object.assign(monitor, { stage, round, stageText: event.stageText, currentStageType: type, isFighting: false });
    const listeners = monitor.listeners('stageChange');
    expect(listeners).toHaveLength(1);
    await listeners[0](event);
}

async function fight() {
    monitor.isFighting = true;
    const listeners = monitor.listeners('fightingStart');
    expect(listeners).toHaveLength(1);
    await listeners[0]();
}

beforeEach(() => {
    vi.resetAllMocks();
    io.sleep.mockImplementation(async (ms: number) => {
        if (io.sleep.mock.calls.length > 30) throw new Error('测试未能结束战斗轮询');
        if (ms === 2000) monitor.isFighting = false;
    });
    io.walk.mockImplementation(async () => { monitor.isFighting = !monitor.isFighting; });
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
    expect(monitor.listenerCount('stageChange')).toBe(0);
    expect(monitor.listenerCount('fightingStart')).toBe(0);
    monitor.reset();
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
    const shop = [Object.values(getCurrentChessData())[0], null, null, null, null];
    io.shop.mockResolvedValueOnce(Array(5).fill(null)).mockResolvedValueOnce(shop);
    io.coin.mockResolvedValueOnce(32).mockResolvedValue(0);
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(state.getSnapshotSync()).toMatchObject({ gold: 0, shopUnits: shop });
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
    const [oldUnit, newUnit] = Object.values(getCurrentChessData());
    const newest = [newUnit, null, null, null, null];
    io.shop.mockResolvedValueOnce(Array(5).fill(null))
        .mockResolvedValueOnce([oldUnit, null, null, null, null]).mockResolvedValueOnce(newest);
    io.coin.mockResolvedValueOnce(32).mockImplementationOnce(async () => {
        io.coin.mockResolvedValue(6);
        await strategy.refreshGameState();
        return value;
    });
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(io.loot).not.toHaveBeenCalled();
    expect(io.reset).toHaveBeenCalledTimes(1);
    expect(state.getSnapshotSync()).toMatchObject({ gold: 6, shopUnits: newest });
});

it.each([
    [GameStageType.PVP, 3], [GameStageType.PVE, 7], [GameStageType.EARLY_PVE, 3], [GameStageType.AUGMENT, 2],
] as const)('%s：失效后同回合的战斗事件不再发出输入', async (type, round) => {
    if (type === GameStageType.AUGMENT) io.coin.mockResolvedValueOnce(32).mockResolvedValue(null);
    await stage(type, round);
    if (type === GameStageType.AUGMENT) expect(io.roll).toHaveBeenCalledTimes(1);
    expect(state.hasSnapshot()).toBe(false);
    io.click.mockClear();
    io.reset.mockClear();
    io.loot.mockResolvedValue([{ x: 1, y: 1, type: 'normal' }]);
    await fight();
    expect(io.click).not.toHaveBeenCalled();
    expect(io.walk).not.toHaveBeenCalled();
    expect(io.reset).not.toHaveBeenCalled();
    expect(io.loot).not.toHaveBeenCalled();
});

it('失败后下一回合正常读到 0，战斗事件可以恢复', async () => {
    await stage(GameStageType.PVP);
    await fight();
    expect(io.walk).not.toHaveBeenCalled();
    io.coin.mockResolvedValue(0);
    await stage(GameStageType.PVP, 5);
    expect(state.getSnapshotSync()?.gold).toBe(0);
    await fight();
    expect(io.walk).toHaveBeenCalledTimes(1);
});

it.each([1, 2])('1-%i 未开商店不需要金币快照', async round => {
    await stage(GameStageType.EARLY_PVE, round);
    expect(io.coin).not.toHaveBeenCalled();
    expect(state.hasSnapshot()).toBe(false);
    await fight();
    expect(io.loot).toHaveBeenCalledTimes(1);
});

it('新回合正采集时战斗事件不能借用上一轮快照', async () => {
    io.coin.mockResolvedValue(0);
    await stage(GameStageType.PVP);
    expect(state.hasSnapshot()).toBe(true);
    const next = stage(GameStageType.PVP, 5);
    await fight();
    await next;
    expect(io.walk).not.toHaveBeenCalled();
});

it('商店重读尚未完成时战斗事件不能使用刷新前的快照', async () => {
    io.coin.mockResolvedValueOnce(32).mockImplementationOnce(async () => {
        await fight();
        return null;
    });
    await stage(GameStageType.PVP, 2);
    expect(io.roll).toHaveBeenCalledTimes(1);
    expect(io.walk).not.toHaveBeenCalled();
    expect(state.hasSnapshot()).toBe(false);
});

it.each([GameStageType.AUGMENT, GameStageType.STAR_GOD_CHOOSE])(
    '%s 等待选项期间重置后，不再发出选择或重建快照', async type => {
        io.sleep.mockResolvedValueOnce(undefined).mockImplementationOnce(async () => { strategy.reset(); });
        io.coin.mockResolvedValue(7);
        await stage(type, 2);
        expect(io.click).not.toHaveBeenCalled();
        expect(io.coin).not.toHaveBeenCalled();
        expect(state.hasSnapshot()).toBe(false);
    });

it('战斗扫描期间快照失效，不再处理扫描结果', async () => {
    io.coin.mockResolvedValueOnce(0).mockResolvedValue(null);
    await stage(GameStageType.PVP);
    io.reset.mockClear();
    io.loot.mockImplementationOnce(async () => {
        await strategy.refreshGameState();
        return [{ x: 1, y: 1, type: 'normal' }];
    });
    await fight();
    expect(state.hasSnapshot()).toBe(false);
    expect(io.click).not.toHaveBeenCalled();
    expect(io.reset).not.toHaveBeenCalled();
    expect(io.walk).not.toHaveBeenCalled();
});
