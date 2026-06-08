//location.js
import { BASE_URL } from './index';

export const addStore = `${BASE_URL}/admin/store/add/`;
export const listStores = `${BASE_URL}/admin/stores/`;
export const changeStore = `${BASE_URL}/admin/store/update/<str:store_id>/`;
export const deleteStore = `${BASE_URL}/admin/store/delete/<str:store_id>/`; 