import { configureStore } from '@reduxjs/toolkit';
import airReducer   from './slices/airSlice';
import uiReducer    from './slices/uiSlice';
import citiesReducer from './slices/citiesSlice';
export const store = configureStore({ reducer:{ air:airReducer, ui:uiReducer, cities:citiesReducer } });
