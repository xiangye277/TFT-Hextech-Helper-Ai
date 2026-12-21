import { afterEach, expect, it, vi } from 'vitest';
import { logStore } from '../src/stores/logStore';

afterEach(() => {
    logStore.dispose();
    vi.unstubAllGlobals();
});

it('重复初始化只订阅一次，热更新清理后可重新订阅', () => {
    const detach = vi.fn();
    const on = vi.fn(() => detach);
    vi.stubGlobal('window', { ipc: { on } });
    logStore.init();
    logStore.init();
    expect(on).toHaveBeenCalledExactlyOnceWith('log-message', expect.any(Function));
    const listener = vi.fn();
    logStore.subscribe(listener);
    logStore.dispose();
    logStore.dispose();
    expect(detach).toHaveBeenCalledTimes(1);
    logStore.init();
    expect(on).toHaveBeenCalledTimes(2);
    expect(listener).not.toHaveBeenCalled();
});
