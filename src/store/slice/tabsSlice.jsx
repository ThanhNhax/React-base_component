import { createSlice } from '@reduxjs/toolkit';

const initialState = {
	tabs: [],
	selectedTab: -1,
	loading: false,
	selectMaster: 0
};

const tabBarSlice = createSlice({
	name: 'tabBar',
	initialState,
	reducers: {
		addTab: (state, action) => {
			const exists = state.tabs.some(t => t.path === action.payload.newTab.path);
			if (!exists) {
				state.tabs.push(action.payload.newTab); // Immer lo việc clone
			}
		},
		closeTab: (state, action) => {

			const index = state.tabs.findIndex(t => t.path === action.payload.path);
			if (index !== -1) state.tabs.splice(index, 1);

		},
		closeAll: (state, action) => {
			state.tabs = [];
			state.selectedTab = null;
		},
		selectTab: (state, action) => {
			state.selectedTab = action.payload;
		},
		unselectTab: (state, action) => {
			state.selectedTab = null;
		},
		addAndSelectTab: (state, action) => {
			const exists = state.tabs.some(t => t.path === action.payload.newTab.path);
			if (!exists) {
				state.tabs.push(action.payload.newTab);
			}
			state.selectedTab = action.payload.newTab.path;
		},
		onSelectMaster: (state, action) => {
			state.selectMaster = action.payload.selectMaster;

		},
		openLoading: (state, action) => {
			state.loading = true;
		},
		closeLoading: (state, action) => {
			state.loading = false;
		}
	}
});

export const {
	addTab,
	closeTab,
	selectTab,
	unselectTab,
	openLoading,
	closeLoading,
	onSelectMaster,
	addAndSelectTab,
	closeAll
} = tabBarSlice.actions;

export default tabBarSlice.reducer;
