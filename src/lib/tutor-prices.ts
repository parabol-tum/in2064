// EUR cents. The regular catalog applies to every real Polar checkout, including sandbox.
export type TutorPrices = Readonly<{ month: number; semester: number }>;
export const regularPrices: TutorPrices = { month: 999, semester: 2999 };
export const previewPrices: TutorPrices = { month: 499, semester: 1999 };
