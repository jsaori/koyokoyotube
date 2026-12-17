/**
 * 動画の長さ（秒）を「m:ss」「mm:ss」「h:mm:ss」の文字列にする。
 * 分と秒は 2 桁にそろえ、時間は 1 時間以上のときだけ付ける（24 時間を超えても時間で数える）。
 */
export const formatVideoDuration = (durationSeconds) => {
  const total = Math.max(0, Math.floor(Number(durationSeconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
};
