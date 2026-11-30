// Vilket utseende som visas just nu (1 = jarvis-mod-1, 2 = jarvis-mod-2). App sätter värdet.
import { createContext, useContext } from 'react';

export const ModContext = createContext<1 | 2>(1);
export const useMod = () => useContext(ModContext);
