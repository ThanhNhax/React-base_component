import { createContext, useContext } from "react";

export const InitContext = createContext(null);

export const useInit = () => useContext(InitContext);
