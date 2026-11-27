import { useState } from 'react';
import { CursorContext, type CursorState } from './cursorState';

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CursorState>('default');
  return (
    <CursorContext.Provider value={{ state, setState }}>
      {children}
    </CursorContext.Provider>
  );
}
