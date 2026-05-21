const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
const contractData = require("./contract.json");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
const COMMODITIES = ["Rice", "Wheat", "Sugar", "Kerosene"];
const UNITS = ["kg", "kg", "kg", "L"];

function getContract(signer) { return new ethers.Contract(contractData.address, contractData.abi, signer || provider); }
const ADMIN_PRIVATE_KEY = process.env.ADMIN_PRIVATE_KEY || "0x59c6995e998f97a5a0044966f094538c5f8d8c5f5ad7881e6531e20f40894a2a"; // hardhat default

function getSigner(key) {
    if(!key) return new ethers.Wallet(ADMIN_PRIVATE_KEY, provider);

    // if user passed an address instead of private key
    if(key.length === 42 && key.startsWith("0x")){
        return new ethers.Wallet(ADMIN_PRIVATE_KEY, provider);
    }

    const k = key.startsWith("0x") ? key : "0x" + key;
    return new ethers.Wallet(k, provider);
}

function safeRemaining(alloc, dist) {
    const a = BigInt(alloc.toString());
    const d = BigInt(dist.toString());
    return (a >= d ? a - d : 0n).toString();
}

function formatShop(addr, s, alloc, dist) {
    return {
        address: addr, name: s.name, ownerName: s.ownerName,
        location: s.location, active: s.active,
        registeredAt: Number(s.registeredAt) > 0 ? new Date(Number(s.registeredAt) * 1000).toLocaleString() : "—",
        stock: COMMODITIES.map((name, i) => ({
            commodity: name, unit: UNITS[i], commodityIndex: i,
            allocated: alloc[i].toString(),
            distributed: dist[i].toString(),
            remaining: safeRemaining(alloc[i], dist[i])
        }))
    };
}

function formatBeneficiary(addr, b, quota, dist) {
    return {
        address: addr, name: b.name, aadhaarId: b.aadhaarId,
        active: b.active,
        registeredAt: Number(b.registeredAt) > 0 ? new Date(Number(b.registeredAt) * 1000).toLocaleString() : "—",
        quotas: COMMODITIES.map((name, i) => ({
            commodity: name, unit: UNITS[i], commodityIndex: i,
            quota: quota[i].toString(),
            distributed: dist[i].toString(),
            remaining: safeRemaining(quota[i], dist[i]),
            percent: Number(quota[i]) > 0 ? Math.min(100, Math.round((Number(dist[i]) / Number(quota[i])) * 100)) : 0
        }))
    };
}

// ── AUTH ─────────────────────────────────────────────────────────

app.post("/auth/login", async (req, res) => {
    try {
        const { privateKey } = req.body;
        if (!privateKey) return res.status(400).json({ error: "Private key required" });
        const wallet = getSigner(privateKey.trim());
        const address = wallet.address;
        const c = getContract();
        const adminAddress = await c.getAdminAddress();
        const shop = await c.shops(address);
        const ben = await c.beneficiaries(address);

        let role = "public";
        if (address.toLowerCase() === adminAddress.toLowerCase()) role = "admin";
        else if (shop.registered) role = shop.active ? "shop" : "shop_inactive";
        else if (ben.registered) role = ben.active ? "beneficiary" : "beneficiary_inactive";

        res.json({ address, role, adminAddress });
    } catch (e) { res.status(400).json({ error: "Invalid private key — " + e.message }); }
});

app.post("/auth/check-address", async (req, res) => {
    try {
        const { address } = req.body;
        if (!ethers.isAddress(address)) return res.status(400).json({ error: "Invalid Ethereum address" });
        const c = getContract();
        const [isBen, isShop] = await c.isAddressRegistered(address);
        const adminAddr = await c.getAdminAddress();
        const isAdmin = address.toLowerCase() === adminAddr.toLowerCase();
        res.json({ address, isBeneficiary: isBen, isShop, isAdmin });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── ADMIN ─────────────────────────────────────────────────────────

app.post("/admin/register-beneficiary", async (req, res) => {
    try {
        const { adminKey, address, name, aadhaarId, riceQuota, wheatQuota, sugarQuota, keroseneQuota } = req.body;
        if (!ethers.isAddress(address)) return res.status(400).json({ error: "Invalid Ethereum address" });
        if (!name || name.trim() === "") return res.status(400).json({ error: "Name is required" });
        const c = getContract(getSigner(adminKey));
        const tx = await c.registerBeneficiary(
            address, name.trim(), aadhaarId || "",
            parseInt(riceQuota) || 0, parseInt(wheatQuota) || 0,
            parseInt(sugarQuota) || 0, parseInt(keroseneQuota) || 0
        );
        await tx.wait();
        res.json({ success: true, txHash: tx.hash });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.post("/admin/register-shop", async (req, res) => {
    try {
        const { adminKey, address, name, ownerName, location } = req.body;
        if (!ethers.isAddress(address)) return res.status(400).json({ error: "Invalid Ethereum address" });
        if (!name || name.trim() === "") return res.status(400).json({ error: "Shop name is required" });
        const c = getContract(getSigner(adminKey));
        const tx = await c.registerShop(address, name.trim(), ownerName || "", location || "");
        await tx.wait();
        res.json({ success: true, txHash: tx.hash });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.post("/admin/allocate-stock", async (req, res) => {
    try {
        const { adminKey, shopAddress, commodity, amount, note } = req.body;
        if (!amount || parseInt(amount) <= 0) return res.status(400).json({ error: "Amount must be greater than 0" });
        const c = getContract(getSigner(adminKey));
        const tx = await c.allocateStock(shopAddress, parseInt(commodity), parseInt(amount), note || "");
        await tx.wait();
        res.json({ success: true, txHash: tx.hash });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.post("/admin/set-shop-status", async (req, res) => {
    try {
        const { adminKey, address, active } = req.body;
        const tx = await getContract(getSigner(adminKey)).setShopActive(address, active);
        await tx.wait();
        res.json({ success: true });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.post("/admin/set-beneficiary-status", async (req, res) => {
    try {
        const { adminKey, address, active } = req.body;
        const tx = await getContract(getSigner(adminKey)).setBeneficiaryActive(address, active);
        await tx.wait();
        res.json({ success: true });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.post("/admin/update-quota", async (req, res) => {
    try {
        const { adminKey, address, riceQuota, wheatQuota, sugarQuota, keroseneQuota } = req.body;
        const tx = await getContract(getSigner(adminKey)).updateBeneficiaryQuota(
            address, parseInt(riceQuota)||0, parseInt(wheatQuota)||0,
            parseInt(sugarQuota)||0, parseInt(keroseneQuota)||0);
        await tx.wait();
        res.json({ success: true });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.get("/admin/shops", async (req, res) => {
    try {
        const c = getContract();
        const addrs = await c.getShopList();
        const shops = await Promise.all(addrs.map(async addr => {
            const s = await c.shops(addr);
            const [alloc, dist] = await c.getShopStock(addr);
            return formatShop(addr, s, alloc, dist);
        }));
        res.json(shops);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/admin/beneficiaries", async (req, res) => {
    try {
        const c = getContract();
        const addrs = await c.getBeneficiaryList();
        const list = await Promise.all(addrs.map(async addr => {
            const b = await c.beneficiaries(addr);
            const [quota, dist] = await c.getBeneficiaryQuotas(addr);
            return formatBeneficiary(addr, b, quota, dist);
        }));
        res.json(list);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/admin/transactions", async (req, res) => {
    try {
        const c = getContract();
        const count = Number(await c.getTransactionCount());
        const txs = [];
        for (let i = count - 1; i >= 0; i--) {
            const t = await c.getTransaction(i);
            const shopData = await c.shops(t[0]);
            const benData = await c.beneficiaries(t[1]);
            txs.push({
                index: i, shop: t[0], shopName: shopData.name || "Unknown",
                beneficiary: t[1], beneficiaryName: benData.name || "Unknown",
                commodity: COMMODITIES[Number(t[2])], unit: UNITS[Number(t[2])],
                amount: t[3].toString(), timestamp: new Date(Number(t[4]) * 1000).toLocaleString()
            });
        }
        res.json(txs);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/admin/allocations", async (req, res) => {
    try {
        const c = getContract();
        const count = Number(await c.getAllocationCount());
        const records = [];
        for (let i = count - 1; i >= 0; i--) {
            const a = await c.getAllocation(i);
            const shop = await c.shops(a[0]);
            records.push({
                index: i, shopAddress: a[0], shopName: shop.name || "Unknown",
                commodity: COMMODITIES[Number(a[1])], unit: UNITS[Number(a[1])],
                amount: a[2].toString(),
                timestamp: new Date(Number(a[3]) * 1000).toLocaleString(),
                note: a[4]
            });
        }
        res.json(records);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/admin/month-info", async (req, res) => {
    try {
        const info = await getContract().getMonthInfo();
        res.json({
            currentMonth: info[0].toString(),
            monthStart: new Date(Number(info[1]) * 1000).toLocaleString(),
            monthEnd: new Date(Number(info[2]) * 1000).toLocaleString(),
            daysLeft: info[3].toString()
        });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── SHOP ──────────────────────────────────────────────────────────

app.post("/shop/distribute", async (req, res) => {
    try {
        const { shopKey, beneficiaryAddress, commodity, amount } = req.body;
        if (!shopKey) return res.status(400).json({ error: "Shop private key missing" });
        if (!ethers.isAddress(beneficiaryAddress)) return res.status(400).json({ error: "Invalid beneficiary address" });
        if (!amount || parseInt(amount) <= 0) return res.status(400).json({ error: "Amount must be greater than 0" });

        const signer = getSigner(shopKey.trim());
        const c = getContract(signer);

        // Pre-checks before sending tx
        const shopAddr = signer.address;
        const shop = await c.shops(shopAddr);
        if (!shop.registered) return res.status(400).json({ error: "This wallet is not a registered shop" });
        if (!shop.active) return res.status(400).json({ error: "This shop is deactivated" });

        const ben = await c.beneficiaries(beneficiaryAddress);
        if (!ben.registered) return res.status(400).json({ error: "Beneficiary not registered" });
        if (!ben.active) return res.status(400).json({ error: "Beneficiary is deactivated" });

        const commodityIdx = parseInt(commodity);
        const [alloc, dist] = await c.getShopStock(shopAddr);
        const remaining = BigInt(alloc[commodityIdx].toString()) - BigInt(dist[commodityIdx].toString());
        if (remaining < BigInt(parseInt(amount))) {
            return res.status(400).json({ error: `Insufficient shop stock. Available: ${remaining.toString()} ${UNITS[commodityIdx]}` });
        }

        const [quota, benDist] = await c.getBeneficiaryQuotas(beneficiaryAddress);
        const benRemaining = BigInt(quota[commodityIdx].toString()) - BigInt(benDist[commodityIdx].toString());
        if (benRemaining < BigInt(parseInt(amount))) {
            return res.status(400).json({ error: `Exceeds beneficiary monthly quota. Remaining: ${benRemaining.toString()} ${UNITS[commodityIdx]}` });
        }

        const tx = await c.distributeRation(beneficiaryAddress, commodityIdx, parseInt(amount));
        await tx.wait();
        res.json({ success: true, txHash: tx.hash });
    } catch (e) { res.status(400).json({ error: e.reason || e.message }); }
});

app.get("/shop/info/:address", async (req, res) => {
    try {
        const c = getContract();
        const s = await c.shops(req.params.address);
        if (!s.registered) return res.json({ registered: false });
        const [alloc, dist] = await c.getShopStock(req.params.address);
        res.json({ registered: true, ...formatShop(req.params.address, s, alloc, dist) });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/shop/beneficiaries", async (req, res) => {
    try {
        const c = getContract();
        const addrs = await c.getBeneficiaryList();
        const list = await Promise.all(addrs.map(async addr => {
            const b = await c.beneficiaries(addr);
            const [quota, dist] = await c.getBeneficiaryQuotas(addr);
            return formatBeneficiary(addr, b, quota, dist);
        }));
        res.json(list.filter(b => b.active));
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── USER ──────────────────────────────────────────────────────────

app.get("/user/history/:address", async (req, res) => {
    try {
        const c = getContract();
        const b = await c.beneficiaries(req.params.address);
        if (!b.registered) return res.status(404).json({ error: "Not registered as beneficiary" });
        const [quota, dist] = await c.getBeneficiaryQuotas(req.params.address);
        const monthInfo = await c.getMonthInfo();
        const result = await c.getBeneficiaryTransactions(req.params.address);
        const history = result[0].map((shop, i) => ({
            shop,
            commodity: COMMODITIES[Number(result[1][i])],
            unit: UNITS[Number(result[1][i])],
            amount: result[2][i].toString(),
            timestamp: new Date(Number(result[3][i]) * 1000).toLocaleString()
        })).reverse();
        res.json({
            ...formatBeneficiary(req.params.address, b, quota, dist),
            monthInfo: {
                daysLeft: monthInfo[3].toString(),
                monthEnd: new Date(Number(monthInfo[2]) * 1000).toLocaleString()
            },
            history
        });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── PUBLIC ────────────────────────────────────────────────────────

app.get("/public/stats", async (req, res) => {
    try {
        const c = getContract();
        const [shopAddrs, benAddrs, txCount, allocCount, monthInfo] = await Promise.all([
            c.getShopList(), c.getBeneficiaryList(),
            c.getTransactionCount(), c.getAllocationCount(), c.getMonthInfo()
        ]);
        const activeShops = await Promise.all(shopAddrs.map(a => c.shops(a)));
        const activeBens = await Promise.all(benAddrs.map(a => c.beneficiaries(a)));
        res.json({
            totalShops: shopAddrs.length,
            activeShops: activeShops.filter(s => s.active).length,
            totalBeneficiaries: benAddrs.length,
            activeBeneficiaries: activeBens.filter(b => b.active).length,
            totalTransactions: txCount.toString(),
            totalAllocations: allocCount.toString(),
            contractAddress: contractData.address,
            monthInfo: {
                daysLeft: monthInfo[3].toString(),
                monthEnd: new Date(Number(monthInfo[2]) * 1000).toLocaleString()
            }
        });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/public/transactions", async (req, res) => {
    try {
        const c = getContract();
        const count = Number(await c.getTransactionCount());
        const txs = [];
        for (let i = count - 1; i >= 0; i--) {
            const t = await c.getTransaction(i);
            const shopData = await c.shops(t[0]);
            const benData = await c.beneficiaries(t[1]);
            txs.push({
                shop: t[0], shopName: shopData.name || "Unknown",
                beneficiary: t[1], beneficiaryName: benData.name || "Unknown",
                commodity: COMMODITIES[Number(t[2])], unit: UNITS[Number(t[2])],
                amount: t[3].toString(), timestamp: new Date(Number(t[4]) * 1000).toLocaleString()
            });
        }
        res.json(txs);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/public/allocations", async (req, res) => {
    try {
        const c = getContract();
        const count = Number(await c.getAllocationCount());
        const records = [];
        for (let i = count - 1; i >= 0; i--) {
            const a = await c.getAllocation(i);
            const shop = await c.shops(a[0]);
            records.push({
                shopAddress: a[0], shopName: shop.name || "Unknown",
                commodity: COMMODITIES[Number(a[1])], unit: UNITS[Number(a[1])],
                amount: a[2].toString(),
                timestamp: new Date(Number(a[3]) * 1000).toLocaleString(),
                note: a[4]
            });
        }
        res.json(records);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/public/shops", async (req, res) => {
    try {
        const c = getContract();
        const addrs = await c.getShopList();
        const shops = await Promise.all(addrs.map(async addr => {
            const s = await c.shops(addr);
            const [alloc, dist] = await c.getShopStock(addr);
            return formatShop(addr, s, alloc, dist);
        }));
        res.json(shops);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.get("/contract-address", (req, res) => res.json({ address: contractData.address }));

app.listen(PORT, () => {
    console.log(`\n  RationChain backend running on http://localhost:${PORT}\n`);
});
