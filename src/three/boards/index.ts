import { build as ballrun } from './ballrun.ts';
import { build as chain } from './chain.ts';
import { build as classic } from './classic.ts';
import type { BoardContent, BoardContext } from './types.ts';
import { build as wires } from './wires.ts';

export const builders: Record<string, (ctx: BoardContext) => BoardContent> = { classic, chain, wires, ballrun };
