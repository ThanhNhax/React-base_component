import { createContext, useContext, useState } from "react";

const PageContext = createContext({ menuCd: "" });

export const PageProvider = ({ menuCd, children, menuName }) => {
    return (
        <PageContext.Provider value={{ menuCd, menuName }}>
            {children}
        </PageContext.Provider>
    );
};

export const usePageContext = () => useContext(PageContext);
