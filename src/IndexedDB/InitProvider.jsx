import { useCallback, useEffect, useMemo, useState } from "react";
import { InitContext } from "./InitContext";
import { Loading } from "components/Loading/Loading";

export const InitProvider = ({ children }) => {
  const [init, setInit] = useState({});
  const [loading, setLoading] = useState(true);
  const [cacheReady, setCacheReady] = useState(false);

  const loadInitData = useCallback(async () => {
    setLoading(true);
    
    // MOCK DATA: Giả lập thời gian load data (nếu cần)
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // MOCK DATA: Trả về dữ liệu trống hoặc dữ liệu mẫu cho boilerplate
    setInit({});
    setCacheReady(true);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInitData();
  }, [loadInitData]);

  const contextValue = useMemo(() => ({
    data: init,
    reInit: loadInitData
  }), [init, loadInitData]);

  if (loading || !cacheReady) return <Loading visible={true} />;

  return (
    <InitContext.Provider value={contextValue}>
      {children}
    </InitContext.Provider>
  );
};
