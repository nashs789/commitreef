// 산호 색과 종류. 굽기 도구와 수족관이 함께 쓴다. 색: 본색, 그늘, 끝의 밝은 색
export const PALETTES: [string, string, string][] = [
  ['#f0705f', '#8d2f45', '#ffe3d3'], ['#d85a90', '#6d2458', '#ffd3e6'], ['#eaa544', '#8f4f24', '#fff0c0'], ['#9272d6', '#43307f', '#e8dcff'], ['#5fb59f', '#1f5a5a', '#d8fae6'],
];
/** 종류마다 어울리는 세 가지 색(PALETTES 번호) */
export const CORALS = { stag: [0, 2, 3], fan: [1, 3, 2], plate: [3, 0, 4], brain: [4, 3, 1], bush: [0, 2, 4], tube: [2, 0, 4], anem: [1, 3, 0] };
export type CoralKind = keyof typeof CORALS;
