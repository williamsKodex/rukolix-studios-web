import { apiFetch } from "@/lib/api/client";

// ---- Balance ------------------------------------------------------------
export function getWalletSummary() {
  return apiFetch("/distributor/wallet/wallet");
}

// ---- Deposits (topping up the wallet directly, distinct from content earnings) ----
// Studios Phase 9: `currency` is what the amount is entered (and charged) in.
export function initiateDeposit(amount, gateway, currency) {
  return apiFetch("/distributor/wallet/deposit/initiate", {
    method: "POST",
    body: currency ? { amount, gateway, currency } : { amount, gateway },
  });
}

export function getDepositStatus(reference) {
  return apiFetch(`/distributor/wallet/deposit/${reference}/status`);
}

// ---- Bank accounts --------------------------------------------------------
export function getBanks(gateway) {
  return apiFetch(`/distributor/wallet/banks?gateway=${gateway}`).then((r) => r.banks);
}

export function resolveBankAccount(gateway, accountNumber, bankCode) {
  return apiFetch("/distributor/wallet/bank-accounts/resolve", {
    method: "POST",
    body: { gateway, account_number: accountNumber, bank_code: bankCode },
  });
}

export function addBankAccount(gateway, accountNumber, bankCode, bankName) {
  return apiFetch("/distributor/wallet/bank-accounts", {
    method: "POST",
    body: { gateway, account_number: accountNumber, bank_code: bankCode, bank_name: bankName },
  });
}

export function getBankAccounts() {
  return apiFetch("/distributor/wallet/bank-accounts");
}

export function setDefaultBankAccount(bankAccountId) {
  return apiFetch(`/distributor/wallet/bank-accounts/${bankAccountId}/default`, { method: "PATCH" });
}

// ---- Withdrawals (the primary reason a distributor is here) --------------
export function initiateWithdrawal(amount, bankAccountId, gateway, pin) {
  return apiFetch("/distributor/wallet/withdrawals", {
    method: "POST",
    body: { amount, bank_account_id: bankAccountId, gateway, pin },
  });
}

export function getWithdrawalHistory(page = 1) {
  return apiFetch(`/distributor/wallet/withdrawals?page=${page}`);
}

// ---- Transfers (move money to another Rukolix wallet by tag/email) -------
export function resolveTransferRecipient(identifier) {
  return apiFetch("/distributor/wallet/transfers/resolve", {
    method: "POST",
    body: { identifier },
  });
}

export function sendTransfer(amount, identifier, pin) {
  return apiFetch("/distributor/wallet/transfers", {
    method: "POST",
    body: { amount, identifier, pin },
  });
}

// ---- Transaction history --------------------------------------------------
export function getTransactions(filters = {}, page = 1) {
  const params = new URLSearchParams({ ...filters, page });
  return apiFetch(`/distributor/wallet/transactions?${params.toString()}`);
}

export function getTransactionDetail(uuid) {
  return apiFetch(`/distributor/wallet/transactions/${uuid}`);
}

// ---- PIN --------------------------------------------------------------
export function setWalletPin(pin, pinConfirmation) {
  return apiFetch("/distributor/wallet/pin", {
    method: "POST",
    body: { pin, pin_confirmation: pinConfirmation },
  });
}

export function changeWalletPin(currentPin, newPin, newPinConfirmation) {
  return apiFetch("/distributor/wallet/pin", {
    method: "PATCH",
    body: { current_pin: currentPin, new_pin: newPin, new_pin_confirmation: newPinConfirmation },
  });
}
