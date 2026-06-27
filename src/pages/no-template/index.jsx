export default function NoTemplate({ menuCd = "" }) {
    return (
        <div className="tab-main-GMPIT flex flex-col items-center justify-center h-full gap-4 select-none ">
            <div className="flex flex-col items-center gap-3 opacity-40">
                <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="8" y="8" width="56" height="56" rx="12" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4"/>
                    <path d="M24 36h24M36 24v24" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                <p className="text-2xl font-semibold tracking-wide text-gray-500">No Template</p>
                <p className="text-sm text-gray-400">This page has no UI template yet.</p>
                {menuCd && (
                    <span className="mt-1 px-3 py-1 rounded-full bg-gray-100 text-xs text-gray-400 font-mono">
                        {menuCd}
                    </span>
                )}
            </div>
        </div>
    );
}
