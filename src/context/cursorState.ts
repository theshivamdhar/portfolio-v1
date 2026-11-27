import { createContext, useContext } from 'react';

export type CursorState = 'default' | 'link' | 'photo' | 'stamp' | 'video' | 'scan' | 'open';

export interface CursorCtx {
  state: CursorState;
  setState: (s: CursorState) => void;
}

export const CursorContext = createContext<CursorCtx>({ state: 'default', setState: () => {} });

export const useCursor = () => useContext(CursorContext);
