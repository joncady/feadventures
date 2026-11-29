export const MOVEMENT_ROWS = { left:2,right:3,down:4,up:5,'down-left':6,'down-right':7,'up-right':8,'up-left':9 } as const;
// Chrom's archived atlas orders its two forward diagonals opposite the other sheets.
export function movementRowsFor(key: string): Record<keyof typeof MOVEMENT_ROWS, number> {
  return key === 'chrom' ? {...MOVEMENT_ROWS, 'down-left':7, 'down-right':6} : MOVEMENT_ROWS;
}
// These bow action frames point right in the original sheet. Other action rows point left.
export function actionFlipX(key:string,x:number):boolean { return key === 'archer' || key === 'virion' ? x < 0 : x > 0; }
