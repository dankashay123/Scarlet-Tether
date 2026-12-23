// Round 198: lays the mirror image of a frame's left half over its right half, so an icon is the same on both sides.
export const mir = (f) => { const px = f.px.slice(); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w >> 1; x++) px[y * f.w + f.w - 1 - x] = px[y * f.w + x]; return { ...f, px }; };
