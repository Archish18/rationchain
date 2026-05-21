// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Ration {
    address public admin;

    uint8 constant COMMODITY_COUNT = 4;
    string[4] public COMMODITY_NAMES = ["Rice", "Wheat", "Sugar", "Kerosene"];
    string[4] public COMMODITY_UNITS = ["kg", "kg", "kg", "L"];

    struct Beneficiary {
        string name;
        string aadhaarId;
        uint256[4] monthlyQuota;
        uint256[4] distributed;
        uint256 lastResetMonth;
        bool registered;
        bool active;
        uint256 registeredAt;
    }

    struct Shop {
        string name;
        string ownerName;
        string location;
        uint256[4] stockAllocated;
        uint256[4] stockDistributed;
        bool registered;
        bool active;
        uint256 registeredAt;
    }

    struct AllocationRecord {
        address shop;
        uint8 commodity;
        uint256 amount;
        uint256 timestamp;
        string note;
    }

    struct Transaction {
        address shop;
        address beneficiary;
        uint8 commodity;
        uint256 amount;
        uint256 timestamp;
    }

    mapping(address => Beneficiary) public beneficiaries;
    mapping(address => Shop) public shops;
    Transaction[] public transactions;
    AllocationRecord[] public allocationRecords;
    address[] public beneficiaryList;
    address[] public shopList;

    event BeneficiaryRegistered(address indexed addr, string name, uint256 timestamp);
    event ShopRegistered(address indexed addr, string name, uint256 timestamp);
    event StockAllocated(address indexed shop, uint8 commodity, uint256 amount, uint256 timestamp);
    event RationDistributed(address indexed shop, address indexed beneficiary, uint8 commodity, uint256 amount, uint256 timestamp);
    event BeneficiaryStatusChanged(address indexed addr, bool active);
    event ShopStatusChanged(address indexed addr, bool active);

    modifier onlyAdmin() { require(msg.sender == admin, "Only admin can perform this action"); _; }
    modifier onlyShop() { require(shops[msg.sender].registered && shops[msg.sender].active, "Only active registered shop"); _; }

    constructor() { admin = msg.sender; }

    // ── ADMIN ACTIONS ──────────────────────────────────────────

    function registerBeneficiary(
        address _addr, string memory _name, string memory _aadhaarId,
        uint256 riceQuota, uint256 wheatQuota, uint256 sugarQuota, uint256 keroseneQuota
    ) public onlyAdmin {
        require(_addr != address(0), "Invalid address");
        require(!beneficiaries[_addr].registered, "Address already registered as beneficiary");
        require(!shops[_addr].registered, "Address already registered as a shop");
        require(bytes(_name).length > 0, "Name cannot be empty");

        uint256[4] memory quota = [riceQuota, wheatQuota, sugarQuota, keroseneQuota];
        uint256[4] memory zero = [uint256(0), uint256(0), uint256(0), uint256(0)];
        beneficiaries[_addr] = Beneficiary(_name, _aadhaarId, quota, zero, _currentMonth(), true, true, block.timestamp);
        beneficiaryList.push(_addr);
        emit BeneficiaryRegistered(_addr, _name, block.timestamp);
    }

    function registerShop(
        address _addr, string memory _name, string memory _ownerName, string memory _location
    ) public onlyAdmin {
        require(_addr != address(0), "Invalid address");
        require(!shops[_addr].registered, "Address already registered as a shop");
        require(!beneficiaries[_addr].registered, "Address already registered as beneficiary");
        require(bytes(_name).length > 0, "Shop name cannot be empty");

        uint256[4] memory zero = [uint256(0), uint256(0), uint256(0), uint256(0)];
        shops[_addr] = Shop(_name, _ownerName, _location, zero, zero, true, true, block.timestamp);
        shopList.push(_addr);
        emit ShopRegistered(_addr, _name, block.timestamp);
    }

    function allocateStock(address _shop, uint8 _commodity, uint256 _amount, string memory _note) public onlyAdmin {
        require(shops[_shop].registered, "Shop not registered");
        require(shops[_shop].active, "Shop is inactive");
        require(_commodity < COMMODITY_COUNT, "Invalid commodity index");
        require(_amount > 0, "Amount must be greater than zero");
        shops[_shop].stockAllocated[_commodity] += _amount;
        allocationRecords.push(AllocationRecord(_shop, _commodity, _amount, block.timestamp, _note));
        emit StockAllocated(_shop, _commodity, _amount, block.timestamp);
    }

    function setShopActive(address _addr, bool _active) public onlyAdmin {
        require(shops[_addr].registered, "Shop not registered");
        shops[_addr].active = _active;
        emit ShopStatusChanged(_addr, _active);
    }

    function setBeneficiaryActive(address _addr, bool _active) public onlyAdmin {
        require(beneficiaries[_addr].registered, "Beneficiary not registered");
        beneficiaries[_addr].active = _active;
        emit BeneficiaryStatusChanged(_addr, _active);
    }

    function updateBeneficiaryQuota(address _addr, uint256 riceQ, uint256 wheatQ, uint256 sugarQ, uint256 kerQ) public onlyAdmin {
        require(beneficiaries[_addr].registered, "Beneficiary not registered");
        beneficiaries[_addr].monthlyQuota = [riceQ, wheatQ, sugarQ, kerQ];
    }

    // ── SHOP ACTIONS ────────────────────────────────────────────

    function distributeRation(address _beneficiary, uint8 _commodity, uint256 _amount) public onlyShop {
        require(_commodity < COMMODITY_COUNT, "Invalid commodity");
        Beneficiary storage b = beneficiaries[_beneficiary];
        Shop storage s = shops[msg.sender];
        require(b.registered, "Beneficiary not registered");
        require(b.active, "Beneficiary is inactive");
        require(_amount > 0, "Amount must be greater than zero");
        require(s.stockAllocated[_commodity] - s.stockDistributed[_commodity] >= _amount, "Insufficient shop stock");

        uint256 currentMonth = _currentMonth();
        if (b.lastResetMonth < currentMonth) {
            for (uint8 i = 0; i < COMMODITY_COUNT; i++) b.distributed[i] = 0;
            b.lastResetMonth = currentMonth;
        }

        require(b.distributed[_commodity] + _amount <= b.monthlyQuota[_commodity], "Exceeds beneficiary monthly quota");
        b.distributed[_commodity] += _amount;
        s.stockDistributed[_commodity] += _amount;
        transactions.push(Transaction(msg.sender, _beneficiary, _commodity, _amount, block.timestamp));
        emit RationDistributed(msg.sender, _beneficiary, _commodity, _amount, block.timestamp);
    }

    // ── READ FUNCTIONS ──────────────────────────────────────────

    function isAddressRegistered(address _addr) public view returns (bool isBeneficiary, bool isShop_) {
        return (beneficiaries[_addr].registered, shops[_addr].registered);
    }

    function getBeneficiaryList() public view returns (address[] memory) { return beneficiaryList; }
    function getShopList() public view returns (address[] memory) { return shopList; }
    function getTransactionCount() public view returns (uint256) { return transactions.length; }
    function getAllocationCount() public view returns (uint256) { return allocationRecords.length; }

    function getTransaction(uint256 i) public view returns (address, address, uint8, uint256, uint256) {
        Transaction storage t = transactions[i];
        return (t.shop, t.beneficiary, t.commodity, t.amount, t.timestamp);
    }

    function getAllocation(uint256 i) public view returns (address, uint8, uint256, uint256, string memory) {
        AllocationRecord storage a = allocationRecords[i];
        return (a.shop, a.commodity, a.amount, a.timestamp, a.note);
    }

    function getBeneficiaryQuotas(address _addr) public view returns (uint256[4] memory quota, uint256[4] memory dist) {
        Beneficiary storage b = beneficiaries[_addr];
        quota = b.monthlyQuota;
        uint256 currentMonth = _currentMonth();
        if (b.lastResetMonth < currentMonth) {
            dist = [uint256(0), uint256(0), uint256(0), uint256(0)];
        } else {
            dist = b.distributed;
        }
    }

    function getShopStock(address _addr) public view returns (uint256[4] memory, uint256[4] memory) {
        return (shops[_addr].stockAllocated, shops[_addr].stockDistributed);
    }

    function getBeneficiaryTransactions(address _beneficiary) public view returns (
        address[] memory shops_, uint8[] memory commodities, uint256[] memory amounts, uint256[] memory timestamps
    ) {
        uint256 count = 0;
        for (uint256 i = 0; i < transactions.length; i++) if (transactions[i].beneficiary == _beneficiary) count++;
        shops_ = new address[](count); commodities = new uint8[](count);
        amounts = new uint256[](count); timestamps = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < transactions.length; i++) {
            if (transactions[i].beneficiary == _beneficiary) {
                shops_[idx] = transactions[i].shop; commodities[idx] = transactions[i].commodity;
                amounts[idx] = transactions[i].amount; timestamps[idx] = transactions[i].timestamp;
                idx++;
            }
        }
    }

    function getMonthInfo() public view returns (uint256 currentMonth, uint256 monthStart, uint256 monthEnd, uint256 daysLeft) {
        currentMonth = _currentMonth();
        monthStart = currentMonth * 30 days;
        monthEnd = monthStart + 30 days;
        daysLeft = block.timestamp < monthEnd ? (monthEnd - block.timestamp) / 1 days : 0;
    }

    function _currentMonth() internal view returns (uint256) { return block.timestamp / 30 days; }

    function getAdminAddress() public view returns (address) { return admin; }
}
