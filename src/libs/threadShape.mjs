/**
 * スレッドの登録の形の変換
 *
 * Firestore の threads/{videoId} は実況スレURLを文字列の配列 urls で持つ（ルールで50件を安く検査できるように）。
 * 画面では以前の Realtime Database と同じ threads: [{url}] として扱う。
 */

/**
 * Firestore の文書を画面で使う形にする（urls → threads: [{url}]。サーバーが入れる項目は除く）
 */
export function toThread(data) {
  const { updatedAt, migratedAt, urls, ...thread } = data;
  return { ...thread, threads: (urls || []).map((url) => ({ url })) };
}

/**
 * 画面の形を Firestore の文書にする（threads: [{url, cache?}] → urls）
 */
export function toDocument(thread) {
  const { threads, ...rest } = thread;
  return { ...rest, urls: (threads || []).map((t) => t.url) };
}
