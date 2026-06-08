import { BASE_URL } from './index';

 export const chefGetAllUsers = `${BASE_URL}/chef/location-users/`;
 export const editUserByLocation = `${BASE_URL}/chef/<str:user_email>/update/`;
 export const deleteUserByLocation = `${BASE_URL}/chef/<str:user_email>/delete/`; 