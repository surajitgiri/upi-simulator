export const BANKS = {
  BANK_A: {
    id:         "BANK_A",
    name:       "Mock State Bank",
    ifscPrefix: "MSBA",
    handle:     "mockbankA",
    branch:     "Main Branch",
  },
  BANK_B: {
    id:         "BANK_B",
    name:       "Mock HDFC Bank",
    ifscPrefix: "MHDB",
    handle:     "mockbankB",
    branch:     "City Branch",
  },
  BANK_C: {
    id:         "BANK_C",
    name:       "Mock ICICI Bank",
    ifscPrefix: "MICB",
    handle:     "mockbankC",
    branch:     "Metro Branch",
  },
}

// e.g. "alice@mockbankA" → BANK_A object
export function getBankByHandle(upiId){
    const handle = upiId.split("@")[1]
    return Object.values(BANKS).find((b) => b.handle === handle) || null;
}

 // ─── Validate bank ID ─────────────────────────────────────────────────────────
 export function isValidBankId(bankId){
    return Object.keys(BANKS).includes(bankId);
 }

 // ─── Get all banks (for frontend dropdown) ────────────────────────────────────
export function getAllBanks(){
    return Object.values(BANKS).map((b) => ({
        id: b.id,
        name: b.name,
        handle: b.handle,
        branch: b.branch
    }))
}