// contexts/LoadPanelContext.jsx
import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { Loading } from '../Loading';

const LoadPanelContext = createContext();


const reducer = (state, action) => {
    switch (action.type) {
        case 'SHOW':
            return {
                count: state.count + 1,
                message: action.message || state.message,
            };
        case 'HIDE':
            return {
                count: Math.max(0, state.count - 1),
                message: state.count - 1 === 0 ? '' : state.message,
            };
        default:
            return state;
    }
};

export const useLoadPanel = () => {
    const context = useContext(LoadPanelContext);
    if (!context) throw new Error("useLoadPanel must be used within LoadPanelProvider");
    return context;
};

export const LoadPanelProvider = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, {
        count: 0,
        message: '',
    });

    const showLoadPanel = useCallback((msg = '') => {
        dispatch({ type: 'SHOW', message: msg });
    }, []);

    const hideLoadPanel = useCallback(() => {
        dispatch({ type: 'HIDE' });
    }, []);

    const withLoading = useCallback(async (fn, msg = '') => {
        showLoadPanel(msg);
        try {
            return await fn();
        } finally {
            hideLoadPanel();
        }
    }, [showLoadPanel, hideLoadPanel]);
    // NOTE: contextValue chỉ chứa các hàm ổn định (useCallback deps=[]).
    // Không chứa state (count/message) nên context KHÔNG BAO GIỜ thay đổi
    // → consumers như WorkCenter sẽ không bị re-render khi loading bật/tắt.
    const contextValue = useMemo(() => ({
        showLoadPanel,
        hideLoadPanel,
        withLoading,
    }), [showLoadPanel, hideLoadPanel, withLoading]);

    return (
        <LoadPanelContext.Provider value={contextValue}>
            {children}
            <Loading visible={state.count > 0} />
        </LoadPanelContext.Provider>
    );
};