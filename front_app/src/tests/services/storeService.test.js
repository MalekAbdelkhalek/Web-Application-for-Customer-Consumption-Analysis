import axios from 'axios';
import {
  fetchStores,
  createStore,
  updateStore,
  removeStore,
} from '../../services/storeService';
import { listStores, addStore, deleteStore, changeStore } from '../../api/store';

jest.mock('axios');

describe('storeService', () => {
  const axiosConfig = { withCredentials: true };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all stores', async () => {
    const mockResponse = { data: [{ id: 1, name: 'Test Store' }] };
    axios.get.mockResolvedValue(mockResponse);

    const response = await fetchStores();

    expect(axios.get).toHaveBeenCalledWith(listStores, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should create a new store', async () => {
    const store = { name: 'New Store' };
    const mockResponse = { data: { success: true } };
    axios.post.mockResolvedValue(mockResponse);

    const response = await createStore(store);

    expect(axios.post).toHaveBeenCalledWith(addStore, store, axiosConfig);
    expect(response).toEqual(mockResponse);
  });

  it('should update a store by ID', async () => {
    const id = '123';
    const store = { name: 'Updated Store' };
    const mockResponse = { data: { updated: true } };
    axios.put.mockResolvedValue(mockResponse);

    const response = await updateStore(id, store);

    expect(axios.put).toHaveBeenCalledWith(
      changeStore.replace('<str:store_id>', id),
      store,
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });

  it('should delete a store by ID', async () => {
    const id = '456';
    const mockResponse = { data: { deleted: true } };
    axios.delete.mockResolvedValue(mockResponse);

    const response = await removeStore(id);

    expect(axios.delete).toHaveBeenCalledWith(
      deleteStore.replace('<str:store_id>', id),
      axiosConfig
    );
    expect(response).toEqual(mockResponse);
  });
});
