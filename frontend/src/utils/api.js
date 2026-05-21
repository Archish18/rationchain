import axios from "axios";

const BASE = "http://localhost:5000";

export const api = {
  login: (data) => axios.post(`${BASE}/auth/login`, data),
  checkAddress: (data) => axios.post(`${BASE}/auth/check-address`, data),
  registerBeneficiary: (data) => axios.post(`${BASE}/admin/register-beneficiary`, data),
  registerShop: (data) => axios.post(`${BASE}/admin/register-shop`, data),
  allocateStock: (data) => axios.post(`${BASE}/admin/allocate-stock`, data),
  getShops: () => axios.get(`${BASE}/admin/shops`),
  getBeneficiaries: () => axios.get(`${BASE}/admin/beneficiaries`),
  getTransactions: () => axios.get(`${BASE}/admin/transactions`),
  getAllocations: () => axios.get(`${BASE}/admin/allocations`),
  getMonthInfo: () => axios.get(`${BASE}/admin/month-info`),
  setShopStatus: (data) => axios.post(`${BASE}/admin/set-shop-status`, data),
  setBeneficiaryStatus: (data) => axios.post(`${BASE}/admin/set-beneficiary-status`, data),
  updateQuota: (data) => axios.post(`${BASE}/admin/update-quota`, data),
  distribute: (data) => axios.post(`${BASE}/shop/distribute`, data),
  getShopInfo: (address) => axios.get(`${BASE}/shop/info/${address}`),
  getShopBeneficiaries: () => axios.get(`${BASE}/shop/beneficiaries`),
  getUserHistory: (address) => axios.get(`${BASE}/user/history/${address}`),
  getPublicStats: () => axios.get(`${BASE}/public/stats`),
  getPublicTransactions: () => axios.get(`${BASE}/public/transactions`),
  getPublicAllocations: () => axios.get(`${BASE}/public/allocations`),
  getPublicShops: () => axios.get(`${BASE}/public/shops`),
};

export const COMMODITIES = ["Rice", "Wheat", "Sugar", "Kerosene"];
export const COMMODITY_ICONS = ["🍚", "🌾", "🧂", "🛢️"];
export const COMMODITY_COLORS = ["#1d9e75", "#ba7517", "#378add", "#993556"];
export const UNITS = ["kg", "kg", "kg", "L"];

// All 10 Hardhat default accounts
export const HARDHAT_ACCOUNTS = [
  { address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", key: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", label: "Account 0 — Admin" },
  { address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", key: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d", label: "Account 1" },
  { address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", key: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a", label: "Account 2" },
  { address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", key: "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6", label: "Account 3" },
  { address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", key: "0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926b", label: "Account 4" },
  { address: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc", key: "0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba", label: "Account 5" },
  { address: "0x976EA74026E726554dB657fA54763abd0C3a0aa9", key: "0x92db14e403b83dfe3df233f83dfa3a0d7096f21ca9b0d6d6b8d88b2b4ec1564b", label: "Account 6" },
  { address: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955", key: "0x4bbbf85ce3377467afe5d46f804f221813b2bb87f24d81f60f1fcdbf7cbf4356", label: "Account 7" },
  { address: "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f", key: "0xdbda1821b80551c9d65939329250132c20a57b8a2b2e1c3fbcb6f7e4f5e4f5e4", label: "Account 8" },
  { address: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720", key: "0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6", label: "Account 9" },
];
