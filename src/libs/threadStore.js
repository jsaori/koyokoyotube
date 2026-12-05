import { addDoc, collection, doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { get, ref } from "firebase/database";

import { firestore, realtimedb } from "./InitFirebase";
import { toDocument, toThread } from "./threadShape.mjs";

export { toThread };

/**
 * スレッドの登録（Firestore の threads/{videoId}）と動画の報告（reports）
 *
 * Firestore では実況スレURLを文字列の配列 urls で持ち、画面では threads: [{url}] として扱う。
 *
 * 移行の間は、Firestore に無い動画を Realtime Database の thread から読む（書き込みは Firestore だけ）。
 * Realtime Database の thread・report はルールで書き込みを止めてある。
 */
export const THREADS = "threads";
export const REPORTS = "reports";

export const threadDoc = (videoId) => doc(firestore, THREADS, videoId);

/** 登録が読んだあとに変わっていたときのエラー */
export class ThreadConflictError extends Error {
  constructor() {
    super("thread registration was changed by someone else");
    this.name = "ThreadConflictError";
  }
}

/**
 * 書き込みの競合の確認に使う版（Firestore に最後に書いた時刻）。Firestore に無ければ null
 */
export function versionOf(snapshot) {
  if (!snapshot.exists()) return null;
  return snapshot.get("updatedAt")?.toMillis() ?? 0;
}

/**
 * 動画の登録を読む
 * @returns {Promise<{thread: object | null, version: number | null}>}
 */
export async function getThread(videoId) {
  const snapshot = await getDoc(threadDoc(videoId));
  if (snapshot.exists()) return { thread: toThread(snapshot.data()), version: versionOf(snapshot) };
  // 移行の間のつなぎ: Firestore に写す前の登録
  const legacy = await get(ref(realtimedb, `thread/${videoId}`));
  return { thread: legacy.val(), version: null };
}

/**
 * 動画の登録を書く。読んだあとに誰か（処理の終わりを含む）が書いていたら ThreadConflictError
 * @param {string} videoId
 * @param {object} thread - simul, simulDatetime, threads, update, channelId
 * @param {number | null} version - getThread が返した版
 */
export async function saveThread(videoId, thread, version) {
  const docRef = threadDoc(videoId);
  await runTransaction(firestore, async (tx) => {
    const current = await tx.get(docRef);
    if (versionOf(current) !== version) throw new ThreadConflictError();
    tx.set(docRef, { ...toDocument(thread), updatedAt: serverTimestamp() });
  });
}

/**
 * 動画の報告を書く
 */
export async function addReport(youtubeid, reportno) {
  await addDoc(collection(firestore, REPORTS), { youtubeid, reportno, createdAt: serverTimestamp() });
}
