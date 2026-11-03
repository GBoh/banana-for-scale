// POC: lengths are plain floating-point inches. M1 replaces this with bigint micrometers (BFS Measurement Math).

export const inches = (n: number) => n
export const ft = (feet: number, extraInches = 0) => feet * 12 + extraInches
export const m = (metres: number) => metres / 0.0254
