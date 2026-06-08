//admin.js
import { BASE_URL } from './index';


export const getAdminInfo = `${BASE_URL}/admin/info/`;
export const editAdminInfo = `${BASE_URL}/admin/edit/`;
export const getAdminPhoto = (adminId) => `${BASE_URL}/admin/photo/${adminId}/`;

export const adminGetAllUsers = `${BASE_URL}/admin/users/`;
export const adminEditUser = `${BASE_URL}/admin/users/<str:user_email>/`;
export const adminDeleteUser = `${BASE_URL}/admin/users/<str:user_email>/delete/`; 