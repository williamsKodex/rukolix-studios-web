"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  Coins,
  ArrowDownCircle,
  Send,
  KeySquare,
  Building2,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getRevenueSummary } from "@/lib/api/distributorRevenue";
import {
  getWalletSummary,
  getBankAccounts,
  setDefaultBankAccount,
} from "@/lib/api/distributorWallet";
import DepositModal from "@/Components/studio/Wallet/DepositModal";
import WithdrawModal from "@/Components/studio/Wallet/WithdrawModal";
import TransferModal from "@/Components/studio/Wallet/TransferModal";
import AddBankAccountModal from "@/Components/studio/Wallet/AddBankAccountModal";
import SetPinModal from "@/Components/studio/Wallet/SetPinModal";
import TransactionHistoryPanel from "@/Components/studio/Wallet/TransactionHistoryPanel";
import { ApiError } from "@/lib/api/client";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";

const RANGES = [
  { label: "Today", value: "today" },
  { label: "7D", value: "7d" },
  { label: "28D", value: "28d" },
  { label: "90D", value: "90d" },
  { label: "1Y", value: "1y" },
  { label: "Custom", value: "custom" },
];

const STATUS_COPY = {
  frozen: {
    title: "Your monetization is frozen",
    tone: "amber",
  },
  suspended: {
    title: "Your monetization is suspended",
    tone: "red",
  },
  cancelled: {
    title: "Your monetization is cancelled",
    tone: "red",
  },
};

export default function EarnPage() {
  const [range, setRange] = useState("28d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [revenue, setRevenue] = useState(null);
  const [frozenState, setFrozenState] = useState(null); // { monetization_status, monetization_status_reason }
  const [wallet, setWallet] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const { format } = useCurrency();
  // const [distributorData,setDistributorData] = use
  const { distributor } = useAuth();

  function loadAll() {
    setLoading(true);
    setError(null);
    setFrozenState(null);

    const customParams =
      range === "custom" ? { from: customFrom, to: customTo } : {};

    Promise.all([
      getRevenueSummary(range, customParams),
      getWalletSummary(),
      getBankAccounts(),
    ])
      .then(([rev, w, a]) => {
        setRevenue(rev);
        setWallet(w);
        setAccounts(a);
      })
      .catch((err) => {
        if (
          err instanceof ApiError &&
          err.status === 403 &&
          err.data?.monetization_status
        ) {
          setFrozenState(err.data);
        } else {
          setError(
            err instanceof ApiError
              ? err.message
              : "Couldn't load your earnings.",
          );
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (range !== "custom" || (customFrom && customTo)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch triggered by range changes; loadAll() is also called imperatively after wallet actions.
      loadAll();
    }
  }, [range, customFrom, customTo]);

  function closeModal(shouldReload = false) {
    setModal(null);
    if (shouldReload) loadAll();
  }

  if (frozenState) {
    const copy =
      STATUS_COPY[frozenState.monetization_status] || STATUS_COPY.suspended;
    return (
      <div className="max-w-lg mx-auto mt-16 text-center">
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5 ${
            copy.tone === "amber" ? "bg-amber-500/10" : "bg-red-500/10"
          }`}
        >
          <ShieldAlert
            size={26}
            className={
              copy.tone === "amber" ? "text-amber-400" : "text-red-400"
            }
          />
        </div>
        <h1 className="text-xl font-bold text-zinc-100 mb-2">{copy.title}</h1>
        <p className="text-sm text-zinc-400 mb-1">
          Your content is unaffected, but new earnings are paused until this is
          resolved.
        </p>
        {frozenState.monetization_status_reason && (
          <div className="bg-[#181818] border border-[#272727] rounded-xl px-4 py-3 mt-5 text-left">
            <p className="text-xs text-zinc-500 mb-1">Reason given</p>
            <p className="text-sm text-zinc-300">
              {frozenState.monetization_status_reason}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto text-zinc-100">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Earn</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Your content earnings and payouts
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1 bg-[#181818] border border-[#272727] rounded-full p-1">
            {RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                  range === r.value
                    ? "bg-red-600 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          {range === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="bg-[#181818] border border-[#272727] rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
              />
              <span className="text-zinc-600 text-xs">–</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="bg-[#181818] border border-[#272727] rounded-lg px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
              />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 bg-[#181818] border border-[#272727] rounded-xl"
              />
            ))}
          </div>
          <div className="h-72 bg-[#181818] border border-[#272727] rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              icon={Coins}
              label="Estimated earnings"
              value={format(revenue?.estimated_earnings)}
              change={revenue?.estimated_earnings_change_percent}
            />
            <KpiCard
              icon={Wallet}
              label="Available balance"
              value={format(revenue?.available_balance)}
            />
            <KpiCard
              icon={Clock}
              label="Pending"
              value={format(revenue?.pending)}
            />
            <KpiCard
              icon={TrendingUp}
              label="Lifetime earnings"
              value={format(revenue?.lifetime_earnings)}
            />
          </div>

          {/* Revenue-share earnings wait out an admin-set review period before they can be
              withdrawn. They are already counted in "Available balance" above. */}
          {parseFloat(revenue?.held_balance || 0) > 0 && (
            <div className="flex items-start gap-3 text-xs text-amber-300 bg-amber-950/30 border border-amber-900/40 rounded-lg px-4 py-3">
              <Clock size={16} className="mt-0.5 flex-shrink-0" />
              <p className="leading-relaxed">
                <span className="font-medium">{format(revenue.held_balance)}</span> of your earnings is on hold
                for the {revenue.hold_days}-day review period
                {revenue.next_release_at
                  ? `; the first part is released on ${new Date(revenue.next_release_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}`
                  : ""}
                . You can withdraw up to{" "}
                <span className="font-medium">{format(revenue.withdrawable_balance)}</span> right now.
              </p>
            </div>
          )}

          <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">
              Revenue
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fillGaps(revenue?.daily, revenue?.range)}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#272727"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    tickFormatter={(d) =>
                      new Date(d).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })
                    }
                    axisLine={{ stroke: "#272727" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#1f1f1f",
                      border: "1px solid #3f3f3f",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#d4d4d8" }}
                    formatter={(value) => format(value)}
                    labelFormatter={(d) =>
                      new Date(d).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#dc2626"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">
              Top earning content
            </h2>
            {!revenue?.top_earning_content?.length ? (
              <p className="text-xs text-zinc-500 py-6 text-center">
                No earnings yet in this range.
              </p>
            ) : (
              <div className="space-y-2">
                {revenue.top_earning_content.map((t) => (
                  <Link
                    key={t.type + t.id}
                    href={`/studio/content/details?type=${t.type}&id=${t.id}`}
                    className="flex items-center justify-between bg-[#121212] border border-[#272727] hover:border-[#3f3f3f] rounded-lg px-3 py-2.5 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-11 rounded bg-[#272727] bg-cover bg-center flex-shrink-0"
                        style={
                          t.poster_url
                            ? { backgroundImage: `url(${t.poster_url})` }
                            : undefined
                        }
                      />
                      <div className="min-w-0">
                        <div className="text-sm text-zinc-200 truncate">
                          {t.title}
                        </div>
                        <div className="text-[11px] text-zinc-500 capitalize">
                          {t.type}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-emerald-400 flex-shrink-0">
                      {format(t.amount)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ---- Payout ---- */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-200">Payout</h2>

            <div className="flex flex-wrap gap-2">
              <ActionButton
                icon={ArrowDownCircle}
                label="Withdraw"
                onClick={() => setModal("withdraw")}
                primary
              />
              <ActionButton
                icon={Wallet}
                label="Add money"
                onClick={() => setModal("deposit")}
              />
              <ActionButton
                icon={Send}
                label="Send"
                onClick={() => setModal("transfer")}
              />
              <ActionButton
                icon={KeySquare}
                label={wallet?.has_pin ? "Change PIN" : "Set up PIN"}
                onClick={() =>
                  setModal(wallet?.has_pin ? "change_pin" : "set_pin")
                }
              />
            </div>

            {!wallet?.has_pin && (
              <p className="text-xs text-amber-400 bg-amber-950/30 border border-amber-900/40 rounded-lg px-3 py-2">
                Set up a wallet PIN to enable withdrawals and transfers.
              </p>
            )}

            <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-zinc-200">
                  Bank accounts
                </h3>
                <button
                  onClick={() => setModal("add_account")}
                  className="text-xs text-red-500 hover:text-red-400"
                >
                  + Add account
                </button>
              </div>

              {accounts.length === 0 ? (
                <p className="text-xs text-zinc-500 py-4 text-center">
                  No bank accounts added yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {accounts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between bg-[#121212] border border-[#272727] rounded-lg px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 size={16} className="text-zinc-500" />
                        <div>
                          <div className="text-sm text-zinc-200">
                            {a.bank_name}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {a.account_name} •••• {a.account_number.slice(-4)}
                          </div>
                        </div>
                      </div>
                      {a.is_default ? (
                        <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                          <CheckCircle2 size={12} /> Default
                        </span>
                      ) : (
                        <button
                          onClick={() =>
                            setDefaultBankAccount(a.id)
                              .then(loadAll)
                              .catch(() =>
                                setError("Couldn't set default account."),
                              )
                          }
                          className="text-[11px] text-zinc-500 hover:text-zinc-300"
                        >
                          Make default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <TransactionHistoryPanel />
          </div>

          {/* ---- Monetization status / transparency ---- */}

          {distributor?.commission_rate === null && (
            <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-zinc-200">
                  Monetization status
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-full">
                  <CheckCircle2 size={12} /> Active
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">
                You earn{" "}
                <strong className="text-zinc-200">
                  {revenue?.distribution_rates?.exclusive ?? 60}%
                </strong>{" "}
                of revenue on content distributed{" "}
                <strong className="text-zinc-200">exclusively</strong> on
                Rukolix, and{" "}
                <strong className="text-zinc-200">
                  {revenue?.distribution_rates?.non_exclusive ?? 40}%
                </strong>{" "}
                on <strong className="text-zinc-200">non-exclusive</strong>{" "}
                content also available elsewhere. Rates apply per title based on
                the distribution method you chose when uploading, and can be
                changed by Rukolix — you&apos;ll always see the current rate
                here.
              </p>
            </div>
          )}
        </>
      )}

      {modal === "deposit" && (
        <DepositModal
          onClose={() => closeModal()}
          onDone={() => closeModal(true)}
        />
      )}
      {modal === "withdraw" && (
        <WithdrawModal
          availableBalance={revenue?.available_balance}
          withdrawableBalance={revenue?.withdrawable_balance}
          heldBalance={revenue?.held_balance}
          nextReleaseAt={revenue?.next_release_at}
          onClose={() => closeModal()}
          onDone={() => closeModal(true)}
        />
      )}
      {modal === "transfer" && (
        <TransferModal
          availableBalance={revenue?.available_balance}
          onClose={() => closeModal()}
          onDone={() => closeModal(true)}
        />
      )}
      {modal === "add_account" && (
        <AddBankAccountModal
          onClose={() => closeModal()}
          onAdded={() => closeModal(true)}
        />
      )}
      {modal === "set_pin" && (
        <SetPinModal
          mode="set"
          onClose={() => closeModal()}
          onDone={() => closeModal(true)}
        />
      )}
      {modal === "change_pin" && (
        <SetPinModal
          mode="change"
          onClose={() => closeModal()}
          onDone={() => closeModal(true)}
        />
      )}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, change }) {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-4">
      <div className="flex items-center gap-2 text-zinc-500 mb-2">
        <Icon size={14} />
        <span className="text-[11px]">{label}</span>
      </div>
      <div className="text-xl font-bold text-zinc-100">{value}</div>
      {change !== null && change !== undefined && (
        <div
          className={`flex items-center gap-1 text-[11px] font-medium mt-1 ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}
        >
          {change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(change)}%
        </div>
      )}
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, primary }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 text-sm font-medium py-2 px-4 rounded-full transition-colors ${
        primary
          ? "bg-red-600 hover:bg-red-500 text-white"
          : "bg-[#272727] hover:bg-[#383838] text-zinc-200"
      }`}
    >
      <Icon size={15} />
      {label}
    </button>
  );
}

/** Fill in zero-earning days across the range so the line chart doesn't skip gaps. */
function fillGaps(daily, range) {
  if (!range?.from || !range?.to) return daily || [];

  const byDate = new Map(
    (daily || []).map((d) => [d.date, parseFloat(d.amount)]),
  );
  const result = [];
  const cursor = new Date(range.from);
  const end = new Date(range.to);

  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    result.push({ date: key, amount: byDate.get(key) || 0 });
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}
