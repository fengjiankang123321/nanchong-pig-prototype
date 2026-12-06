/**
 * 表单校验：纯函数，返回字段错误字典。
 * 原型阶段不引额外依赖，规则集中在此便于讲解与复用。
 */
export type FieldErrors = Record<string, string>;

export function required(value: string | number, label: string): string | null {
  if (value === "" || value === null || value === undefined) return `请填写${label}`;
  return null;
}

export function positiveNumber(value: string, label: string): { value: number; error?: string } {
  const num = Number(value);
  if (value.trim() === "" || !Number.isFinite(num)) return { value: 0, error: `请填写有效的${label}` };
  if (num <= 0) return { value: num, error: `${label}须大于 0` };
  return { value: num };
}

export interface PlanFormValues {
  breed: string;
  quantity: string;
  weightMin: string;
  weightMax: string;
  priceMin: string;
  priceMax: string;
  immune: string;
  loading: string;
  transport: string;
  outDate: string;
  priceRange: "区间价" | "一口价";
}

export function validatePlanForm(v: PlanFormValues): FieldErrors {
  const errors: FieldErrors = {};
  const qty = positiveNumber(v.quantity, "数量");
  if (qty.error) errors.quantity = qty.error;

  const wMin = positiveNumber(v.weightMin, "最小体重");
  if (wMin.error) errors.weightMin = wMin.error;
  const wMax = positiveNumber(v.weightMax, "最大体重");
  if (wMax.error) errors.weightMax = wMax.error;
  if (!wMin.error && !wMax.error && wMin.value > wMax.value) errors.weightMax = "最大体重须不小于最小体重";

  const pMin = positiveNumber(v.priceMin, "最低单价");
  if (pMin.error) errors.priceMin = pMin.error;
  const pMax = positiveNumber(v.priceMax, "最高单价");
  if (pMax.error) errors.priceMax = pMax.error;
  if (!pMin.error && !pMax.error && pMin.value > pMax.value) errors.priceMax = "最高单价须不小于最低单价";

  if (!v.breed) errors.breed = "请选择品种";
  if (!v.immune.trim()) errors.immune = "请填写免疫检疫情况";
  if (!v.outDate) errors.outDate = "请选择出栏日期";

  return errors;
}

export interface DemandFormValues {
  breed: string;
  weightMin: string;
  weightMax: string;
  quantity: string;
  priceMin: string;
  priceMax: string;
  location: string;
  paymentTerm: "现结" | "账期";
  arriveBy: string;
  cycle: "按日" | "按周";
}

export function validateDemandForm(v: DemandFormValues, creditAvailable: boolean): FieldErrors {
  const errors: FieldErrors = {};
  const qty = positiveNumber(v.quantity, "采购数量");
  if (qty.error) errors.quantity = qty.error;

  const wMin = positiveNumber(v.weightMin, "最小体重");
  if (wMin.error) errors.weightMin = wMin.error;
  const wMax = positiveNumber(v.weightMax, "最大体重");
  if (wMax.error) errors.weightMax = wMax.error;
  if (!wMin.error && !wMax.error && wMin.value > wMax.value) errors.weightMax = "最大体重须不小于最小体重";

  const pMin = positiveNumber(v.priceMin, "最低单价");
  if (pMin.error) errors.priceMin = pMin.error;
  const pMax = positiveNumber(v.priceMax, "最高单价");
  if (pMax.error) errors.priceMax = pMax.error;
  if (!pMin.error && !pMax.error && pMin.value > pMax.value) errors.priceMax = "最高单价须不小于最低单价";

  if (!v.breed) errors.breed = "请选择品种";
  if (!v.location.trim()) errors.location = "请填写到场地点";
  if (!v.arriveBy) errors.arriveBy = "请选择最晚到场日期";
  if (v.paymentTerm === "账期" && !creditAvailable) errors.paymentTerm = "当前主体无授信额度，仅可选现结";

  return errors;
}
