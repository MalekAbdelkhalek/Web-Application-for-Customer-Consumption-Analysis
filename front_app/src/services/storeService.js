import axios from "axios";
import { listStores, addStore, deleteStore, changeStore } from "../api/store";

const axiosConfig = {
  withCredentials: true,
};

export const fetchStores = () => axios.get(listStores, axiosConfig);

export const createStore = (store) =>
  axios.post(addStore, store, axiosConfig);

export const updateStore = (id, store) =>
  axios.put(changeStore.replace('<str:store_id>', id), store, axiosConfig);


export const removeStore = (id) =>
  axios.delete(deleteStore.replace('<str:store_id>', id), axiosConfig);
 