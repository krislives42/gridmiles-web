import {
  ElectricCarGrantBand,
  getEffectivePurchasePrice,
  getElectricCarGrantAmount,
} from "@/app/lib/ukTaxConstants";

type GrantPriceBlockProps = {
  price: number | null;
  grantBand: ElectricCarGrantBand;
  compact?: boolean;
};

export default function GrantPriceBlock({
  price,
  grantBand,
  compact = false,
}: GrantPriceBlockProps) {
  if (price === null) {
    return <span className="text-slate-400">Price TBC</span>;
  }

  const discount = getElectricCarGrantAmount(grantBand);
  const effectivePrice = getEffectivePurchasePrice(price, grantBand) ?? price;

  if (!grantBand || discount === 0) {
    return (
      <span className={compact ? "font-bold text-white" : "text-3xl font-bold text-white"}>
        £{price.toLocaleString()}
      </span>
    );
  }

  if (compact) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-bold text-emerald-400">
            £{effectivePrice.toLocaleString()}
          </span>
          <span className="text-xs text-slate-400 line-through">
            £{price.toLocaleString()}
          </span>
        </div>
        <span className="text-xs font-medium text-emerald-300">
          Incl. £{discount.toLocaleString()} UK EV Grant
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-bold text-emerald-400">
          £{effectivePrice.toLocaleString()}
        </span>
        <span className="text-base text-slate-400 line-through">
          £{price.toLocaleString()} RRP
        </span>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
        <span>
          UK Electric Car Grant (
          {grantBand === "band1" ? "Band 1" : "Band 2"}): -£
          {discount.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
